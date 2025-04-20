import { Client } from "@/app/(profile)/dashboard/lawyers/clients/page";
import { BACKEND_URL } from "./constants";
import { authFetch } from "./fetch";
import { getSession } from "./session";
import { CaseType } from "./zod";
import { Case } from "@/app/(profile)/dashboard/lawyers/folders/page";




export const getprofile = async () => {
  const response = await authFetch(`${BACKEND_URL}/lawyer/profile`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch profiles");
  }

  return await response.json();
};;export const updateLawyerProfile = async (
  lawyerId: string,
  userData: {
    firstname: string;
    lastname: string;
    email: string;
    phone: string;
  },
  lawyerData: {
    description: string;
    website: string;
    licenseNumber: string;
    experience: number;
    categoryId: string;
  },
  image?: File
) => {
  try {
    const formData = new FormData();
    
    // Append user data
    Object.entries(userData).forEach(([key, value]) => {
      formData.append(`user.${key}`, value);
    });

    // Append lawyer data
    Object.entries(lawyerData).forEach(([key, value]) => {
      formData.append(key, value.toString());
    });

    // Append image if provided
    if (image) {
      formData.append('image', image);
    }

    const response = await authFetch(`${BACKEND_URL}/lawyer/profile`, {
      method: 'PUT',
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Profile update failed');
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating lawyer profile:', error);
    throw error;
  }
};
export const getAllProfiles = async () => {
  const response = await authFetch(`${BACKEND_URL}/lawyer/profiles`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch profiles");
  }

  return await response.json();
};




export const getappointments = async (id: string) => {
  const response = await authFetch(`${BACKEND_URL}/lawyer/appointments/${id}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to fetch appointments: ${errorText}`);
  }
  return await response.json();
};
  export async function updateappointmentStatus(id: string, status: string): Promise<void> {
    const session = await getSession();
    if (!session) {
      throw new Error("User is not authenticated.");
    }
  
    const response = await authFetch(`${BACKEND_URL}/lawyer/${id}`, {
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
  export const createAssistant = async (
    lawyerId: string,
    assistantData: {
      firstname: string;
      lastname: string;
      email: string;
      phone: string;
    }
  ) => {
    const response = await authFetch(`${BACKEND_URL}/lawyer/${lawyerId}/assistants`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(assistantData),
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to create assistant');
    }
  
    return await response.json();
  };
  
  export const getAllAssistants = async (userId: string) => {
    const response = await authFetch(`${BACKEND_URL}/lawyer/${userId}/assistants`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to fetch assistants');
    }
  
    const assistants = await response.json();
  
    return assistants.map((assistant: any) => ({
      id: assistant.id,
      firstname: assistant.user?.firstname || '',
      lastname: assistant.user?.lastname || '',
      email: assistant.user?.email || '',
      phone: assistant.user?.phone || '',
      isActive: assistant.isActive,
      userId: assistant.userId,
    }));
  };

  
  
  
  export const updateAssistant = async (
    lawyerId: string,
    assistantId: string,
    assistantData: {
      firstname?: string;
      lastname?: string;
      email?: string;
      phone?: string;
    }
  ) => {
    const response = await authFetch(`${BACKEND_URL}/lawyer/${lawyerId}/assistants/${assistantId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(assistantData),
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to update assistant');
    }
  
    return await response.json();
  };
  
  export const toggleAssistant = async (
    lawyerId: string,
    assistantId: string
  ) => {
    const response = await authFetch(`${BACKEND_URL}/lawyer/${lawyerId}/assistants/${assistantId}/toggle`, {
      method: 'PATCH',
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to toggle assistant status');
    }
  
    return await response.json();
  };
  
  export const deleteAssistant = async (
    lawyerId: string,
    assistantId: string
  ) => {
    const response = await authFetch(`${BACKEND_URL}/lawyer/${lawyerId}/assistants/${assistantId}`, {
      method: 'DELETE',
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to delete assistant');
    }
  
    return await response.json();
  };
  export const createclient = async (
    lawyerId: string,
    clientData: {
      firstname: string;
      lastname: string;
      email: string;
      phone: string;
      password: string;
      cin?: string;
      dateOfBirth?: string; 
      address?: string;
      profession?: string;
    }
  ) => {
    const response = await authFetch(`${BACKEND_URL}/lawyer/${lawyerId}/clients`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(clientData),
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to create client');
    }
  
    return await response.json();

  };
  export const getAllClients = async (userId: string): Promise<Client[]> => {
    const response = await authFetch(`${BACKEND_URL}/lawyer/${userId}/clients`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to fetch clients');
    }
  
    const clients = await response.json();
  
    return clients.map((client: any) => ({
      id: client.id,
      firstname: client.user?.firstname || client.firstname || '',
      lastname: client.user?.lastname || client.lastname || '',
      email: client.user?.email || client.email || '',
      phone: client.user?.phone || client.phone || '',
      cin: client.cin || '',
      dateOfBirth: client.dateOfBirth || '',
      address: client.address || '',
      profession: client.profession || '',
      userId: client.userId || client.user?.id || ''
    }));
  };
  export const createAvailability = async (date: string, startTime: string, endTime: string,UserId:string) => {
    const response = await authFetch(`${BACKEND_URL}/lawyer/availability`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ date, startTime, endTime }),
    });
  
    if (!response.ok) {
      throw new Error("Failed to add availability");
    }
  
    return await response.json();
  };
  export const getAvailabilitiesByDate = async (date: string, lawyerId: string) => {
    
      const response = await authFetch(`${BACKEND_URL}/lawyer/availabilities/${date}?lawyerId=${lawyerId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
  
      if (!response.ok) {
        throw new Error("Failed to fetch availabilities");
      }
  
      return await response.json();
  };
  export const deleteAvailability = async (id: string) => {
    console.log(`Attempting to delete availability with ID: ${id}`);
  
    try {
      const response = await authFetch(`${BACKEND_URL}/lawyer/availability/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });
  
      console.log("Delete response status:", response.status); 
  
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to delete availability: ${errorText}`);
      }
  
      return await response.json();
    } catch (error) {
      console.error("Error deleting availability", error);
      throw error;
    }
  };
  export const createCase = async ( lawyerId: string,caseData: {
    numbercase:string
    title: string;
    description?: string;
    legalMatterName: string;
    type: CaseType;
    intervention?: string;
    priority?: string;
    clientEmail: string;
    lawyeradvEmail?: string;
    clientadvEmail?: string;
    participants?: string[];
  }) => {
    const response = await authFetch(`${BACKEND_URL}/lawyer/${lawyerId}/cases`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(caseData),
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to create case');
    }
  
    return await response.json();
  };
  export const getAllCases = async (userId: string): Promise<Case[]> => {
    const response = await authFetch(`${BACKEND_URL}/lawyer/${userId}/cases`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to fetch cases');
    }
  
    const cases = await response.json();
  
    return cases.map((caseItem: any) => ({
      id: caseItem.id,
      numbercase: caseItem.numbercase || '',
      title: caseItem.title || '',
      type: caseItem.type || '',
      client: caseItem.client?.user
      ? `${caseItem.client.user.firstname} ${caseItem.client.user.lastname}`
      : 'Inconnu',
      createdAt: caseItem.createdAt || new Date().toISOString()
    }));
  };
  export const getCaseDetailsByNumbercase = async (numbercase: string) => {
    const response = await authFetch(`${BACKEND_URL}/lawyer/cases/${numbercase}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to fetch case details');
    }
  
    return await response.json();
  };
  