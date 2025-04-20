import { Category } from "@/app/(profile)/dashboard/admin/categories/page";
import { BACKEND_URL } from "./constants";
import { authFetch } from "./fetch";
export async function getcategories(): Promise<Category[]> {
    const response = await fetch(`${BACKEND_URL}/admin/category`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
  
    if (!response.ok) {
      throw new Error('Failed to fetch lawyers');
    }
    return await response.json();
}
export const createCategory = async (name: string) => {
    try {
      const response = await authFetch(`${BACKEND_URL}/admin/category`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });
  
      if (!response.ok) {
        throw new Error("Failed to create category");
      }
  
      return await response.json();
    } catch (error) {
      console.error("Error creating category:", error);
      throw error;
    }
  };
  export const updateCategory = async (id: string, name: string) => {
    try {
      const response = await authFetch(`${BACKEND_URL}/admin/category/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });
  
      if (!response.ok) {
        throw new Error("Failed to update category");
      }
  
      return await response.json();
    } catch (error) {
      console.error("Error updating category:", error);
      throw error;
    }
  };

  export const deleteCategory = async (id: string) => {
    try {
      const response = await authFetch(`${BACKEND_URL}/admin/category/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });
  
      if (!response.ok) {
        throw new Error("Failed to delete category");
      }
  
      return await response.json();
    } catch (error) {
      console.error("Error deleting category:", error);
      throw error;
    }
  };
// Tribunal functions
export const getAllTribunals = async () => {
    const response = await authFetch(`${BACKEND_URL}/admin/tribunals`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch tribunals');
    }
    return await response.json();
};

export const getTribunal = async (id: string) => {
    const response = await fetch(`${BACKEND_URL}/admin/tribunals/${id}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch tribunal');
    }
    return await response.json();
};

export const createTribunal = async (data: any) => {
    try {
        const response = await authFetch(`${BACKEND_URL}/admin/tribunals`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            throw new Error("Failed to create tribunal");
        }

        return await response.json();
    } catch (error) {
        console.error("Error creating tribunal:", error);
        throw error;
    }
};
export const deleteTribunal = async (id: string) => {
    try {
        const response = await authFetch(`${BACKEND_URL}/admin/tribunals/${id}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) {
            throw new Error("Failed to delete tribunal");
        }

        return await response.json();
    } catch (error) {
        console.error("Error deleting tribunal:", error);
        throw error;
    }
};


export const updateTribunal = async (id: string, data: any) => {
  try {
    const response = await authFetch(`${BACKEND_URL}/admin/tribunals/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: data.name,
        description: data.description,
        address: data.address
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || 
        `Failed to update tribunal (status: ${response.status})`
      );
    }

    const result = await response.json();
    return {
      ...result,
    
      address: result.address || null
    };
  } catch (error) {
    console.error("Error in updateTribunal:", error);
    throw new Error(
      error instanceof Error ? error.message : "Unknown error occurred"
    );
  }
};
// Courtroom functions
export const getAllCourtrooms = async (tribunalId?: string) => {
  const url = tribunalId 
    ? `${BACKEND_URL}/admin/tribunals/${tribunalId}/courtrooms`
    : `${BACKEND_URL}/admin/courtrooms`;
  
  const response = await authFetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || 'Failed to fetch courtrooms');
  }
  return await response.json();
};

export const getCourtroom = async (id: string) => {
  const response = await authFetch(`${BACKEND_URL}/admin/courtrooms/${id}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || 'Failed to fetch courtroom');
  }
  return await response.json();
};
export const getCourtroomsByTribunal = async (tribunalId: string) => {
  const response = await authFetch(`${BACKEND_URL}/admin/tribunals/${tribunalId}/courtrooms`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || 'Failed to fetch courtrooms by tribunal');
  }
  return await response.json();
};
export const createCourtroom = async (data: {
  name: string;
  number: string;
  tribunalId: string;
  capacity?: number;
  features?: string[];
}) => {
  try {
    const response = await authFetch(`${BACKEND_URL}/admin/courtrooms`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: data.name,
        number: data.number,
        tribunalId: data.tribunalId,
        capacity: data.capacity,
        features: data.features || [],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Failed to create courtroom");
    }

    return await response.json();
  } catch (error) {
    console.error("Error creating courtroom:", error);
    throw error;
  }
};

export const updateCourtroom = async (
  id: string, 
  data: {
    name?: string;
    number?: string;
    capacity?: number;
    features?: string[];
  }
) => {
  try {
    const response = await authFetch(`${BACKEND_URL}/admin/courtrooms/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Failed to update courtroom");
    }

    return await response.json();
  } catch (error) {
    console.error("Error updating courtroom:", error);
    throw error;
  }
};

export const deleteCourtroom = async (id: string) => {
  try {
    const response = await authFetch(`${BACKEND_URL}/admin/courtrooms/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Failed to delete courtroom");
    }

    return await response.json();
  } catch (error) {
    console.error("Error deleting courtroom:", error);
    throw error;
  }
};
// Participants functions
export const createParticipant = async (data: {
  type: string;
  name: string;
  role?: string;
  contact?: string;
  caseId?: string;
}) => {
  try {
    const response = await authFetch(`${BACKEND_URL}/admin/participants`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Failed to create participant");
    }

    return await response.json();
  } catch (error) {
    console.error("Error creating participant:", error);
    throw error;
  }
};

export const getParticipant = async (id: string) => {
  const response = await authFetch(`${BACKEND_URL}/admin/participants/${id}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || 'Failed to fetch participant');
  }
  return await response.json();
};

export const getParticipantsByCase = async (caseId: string) => {
  const response = await authFetch(`${BACKEND_URL}/admin/case/${caseId}/participants`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || 'Failed to fetch participants by case');
  }
  return await response.json();
};

export const getAllParticipants = async () => {
  const response = await authFetch(`${BACKEND_URL}/admin/participants`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || 'Failed to fetch all participants');
  }
  return await response.json();
};

export const updateParticipant = async (
  id: string, 
  data: {
    type?: string;
    name?: string;
    role?: string;
    contact?: string;
    caseId?: string;
  }
) => {
  try {
    const response = await authFetch(`${BACKEND_URL}/admin/participants/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Failed to update participant");
    }

    return await response.json();
  } catch (error) {
    console.error("Error updating participant:", error);
    throw error;
  }
};

export const deleteParticipant = async (id: string) => {
  try {
    const response = await authFetch(`${BACKEND_URL}/admin/participants/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Failed to delete participant");
    }

    return await response.json();
  } catch (error) {
    console.error("Error deleting participant:", error);
    throw error;
  }
};
export const getAllLegalmatters = async () => {
  const response = await authFetch(`${BACKEND_URL}/admin/legal-matters`, {
      method: "GET",
      headers: {
          "Content-Type": "application/json",
      },
  });

  if (!response.ok) {
      throw new Error('Failed to fetch matters');
  }
  return await response.json();
};
export const createLegalMatter = async (data: { name: string; courtrooms?: string[] }) => {
  try {
    const response = await authFetch(`${BACKEND_URL}/admin/legal-matters`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || 'Failed to create legal matter');
    }

    return await response.json();
  } catch (error) {
    console.error("Error creating legal matter:", error);
    throw error;
  }
};
export const deleteMatters = async (id: string) => {
  try {
    const response = await authFetch(`${BACKEND_URL}/admin/legalmatter/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to delete matter");
    }

    return await response.json();
  } catch (error) {
    console.error("Error deleting matter:", error);
    throw error;
  }
};

