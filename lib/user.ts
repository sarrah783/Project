import { redirect } from "next/navigation";
import { BACKEND_URL } from "./constants";
import { getSession } from "./session";
import { authFetch } from "./fetch";
import { accounts } from "@/app/(profile)/dashboard/admin/access/page";


export async function getLawyers(): Promise<accounts[]> {
    const response = await fetch(`${BACKEND_URL}/user/lawyer`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
  
    if (!response.ok) {
      throw new Error('Failed to fetch lawyers');
    }
  
    const data = await response.json();
    return data.map((lawyer: any) => ({
      id: lawyer.id,
      firstname: lawyer.firstname,
      lastname: lawyer.lastname,
      email: lawyer.email,
      documents: lawyer.documents, 
      website: lawyer.website || "N/A",
      licensecode: lawyer.licenseNumber || "N/A", 
      status:lawyer.status
      
    }));
  }

  
  export async function updateLawyerStatus(id: string, status: string): Promise<void> {
    const session = await getSession();
    console.log(BACKEND_URL); 

    if (!session) {
      throw new Error("User is not authenticated.");
    }
  
    const response = await authFetch(`${BACKEND_URL}/user/lawyer/${id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Error updating status: ${errorData.message || "Unknown error"}`);
    }
  }
  export async function getclient() {
    const response = await fetch(`${BACKEND_URL}/user/client`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
  
    if (!response.ok) {
      throw new Error('Failed to fetch clients');
    }
  
    return await response.json();
  
  }
  export async function getadmin() {
    const response = await fetch(`${BACKEND_URL}/user/admin`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
  
    if (!response.ok) {
      throw new Error('Failed to fetch admins');
    }
  
    return await response.json();
  
  }
  export async function updateUser(
    id: string, 
    userData: {
        name?: string;
        email?: string;
        firstname?: string;
        lastname?: string;
        password?:string;
       
    }
) {
    const response = await authFetch(`${BACKEND_URL}/user/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Error updating user: ${errorData.message || "Unknown error"}`);
    }
}
export async function getappointment(id: string) {

  const response = await authFetch(`${BACKEND_URL}/user/appointments`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) {
    throw new Error('Failed to fetch appointments');
  }


  return await response.json();

}
export async function validateAccessToChat(appointmentId: string): Promise<boolean> {

    const response = await authFetch(`${BACKEND_URL}/user/validate/${appointmentId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error('Failed to validate chat access');
    }

    const data = await response.json();
    return data.isAuthorized;  // Returns whether the user is authorized to access the chatroom
  } 
  export async function getChatroom(clientId: string, lawyerId: string) {
    const response = await authFetch(`${BACKEND_URL}/user/${clientId}/${lawyerId}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch chatroom');
    }

    return await response.json();
}

export async function createChatroom(clientId: string, lawyerId: string) {
  const response = await authFetch(`${BACKEND_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ clientId, lawyerId }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`Error creating chatroom: ${errorData.message || "Unknown error"}`);
  }
  return await response.json(); 
}
export async function getChatrooms(userId: string) {
  const response = await authFetch(`${BACKEND_URL}/chat/rooms`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch chatrooms");
  }

  return await response.json(); 
}
export async function verifyAppointmentAccess(apptId: string, userId: string): Promise<boolean> {
  const response = await authFetch(`${BACKEND_URL}/user/${apptId}/join`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to verify video call authorization');
  }

  const data = await response.json();
  return data.isAuthorized;
}

  
