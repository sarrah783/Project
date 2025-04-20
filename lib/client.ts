import { BACKEND_URL } from "./constants";
import { authFetch } from "./fetch";
export async function sendClientRequest(data: {
  lawyerId: string;
  clientId: string;
  message: string;
}) {
  const response = await authFetch(`${BACKEND_URL}/clients/requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Erreur lors de l’envoi de la demande");
  }

  return await response.json();
}


export async function getClientRequestsForLawyer() {
  const response = await authFetch(`${BACKEND_URL}/clients/requests/lawyer`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Erreur lors de la récupération des demandes clients");
  }

  return await response.json();
}


export async function updateClientRequestStatus(data: {
  requestId: string;
  status: "ACCEPTED" | "REFUSED";
}) {
  const response = await authFetch(`${BACKEND_URL}/clients/requests/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Erreur lors de la mise à jour du statut");
  }

  return await response.json();
}
