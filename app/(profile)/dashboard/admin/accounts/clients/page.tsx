"use client";

import React, { useEffect, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash, PlusCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DataTable } from "../../../_components/table/data-table";
import { getclient, updateUser } from "@/lib/user";

export type Client = {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role: string;
};

export default function ClientsPage() {
  const [data, setData] = useState<Client[]>([]);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<string | null>(null);

  // New client form state
  const [newClient, setNewClient] = useState<Omit<Client, 'id'>>({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
    role: "USER",
  });

  // Edit client state
  const [editClient, setEditClient] = useState<Client | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const clientsData = await getclient();
        setData(clientsData);
      } catch (error) {
        console.error("Error fetching clients:", error);
      }
    }
    fetchData();
  }, []);

  const handleAddClient = async () => {
    if (!newClient.firstname || !newClient.lastname || !newClient.email || !newClient.password) {
      setErrorMessage("Please fill all required fields");
      return;
    }
    setErrorMessage("");

    try {
      // Ici vous devriez appeler votre API pour créer un nouveau client
      // const createdClient = await createClient(newClient);
      // setData(prev => [...prev, createdClient]);
      
      setNewClient({
        firstname: "",
        lastname: "",
        email: "",
        password: "",
        role: "USER",
      });
      setShowForm(false);
    } catch (error) {
      console.error("Failed to add client:", error);
      setErrorMessage("Failed to add client. Please try again.");
    }
  };

  const handleUpdateClient = async () => {
    if (!editClient) return;

    try {
      // Inclure toutes les données du client dans la mise à jour
      const updatedClient = await updateUser(editClient.id, editClient);
      
      
      
      setEditClient(null);
    } catch (error) {
      console.error("Failed to update client:", error);
      setErrorMessage("Failed to update client. Please try again.");
    }
  };

  const handleDeleteClick = (id: string) => {
    setClientToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteClient = async () => {
    if (!clientToDelete) return;

    try {
      // Ici vous devriez appeler votre API pour supprimer le client
      // await deleteClient(clientToDelete);
      setData(prevData => prevData.filter(client => client.id !== clientToDelete));
      setIsDeleteDialogOpen(false);
      setClientToDelete(null);
    } catch (error) {
      console.error("Failed to delete client:", error);
    }
  };

  const columns: ColumnDef<Client>[] = [
    {
      accessorKey: "id",
      header: "ID",
    },
    {
      accessorKey: "firstname",
      header: "First Name",
    },
    {
      accessorKey: "lastname",
      header: "Last Name",
    },
    {
      accessorKey: "email",
      header: "Email",
    },

    {
      accessorKey: "actions",
      id: "actions",
      cell: ({ row }) => (
        <div className="flex space-x-2">
          <Button
            onClick={() => setEditClient(row.original)}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 hover:bg-gray-200 dark:hover:bg-gray-800"
            title="Edit"
          >
            <Pencil className="h-4 w-4 text-blue-500" />
          </Button>
          <Button
            onClick={() => handleDeleteClick(row.original.id)}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 hover:bg-gray-200 dark:hover:bg-gray-800"
            title="Delete"
          >
            <Trash className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center justify-between mb-4 pr-2">
        <h1 className="text-2xl text-black dark:text-white font-bold">Clients</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Client
        </Button>
      </div>

      {showForm && (
        <Card className="p-4 mb-4">
          <div className="flex flex-col space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="First Name"
                value={newClient.firstname}
                onChange={(e) => setNewClient({...newClient, firstname: e.target.value})}
              />
              <Input
                placeholder="Last Name"
                value={newClient.lastname}
                onChange={(e) => setNewClient({...newClient, lastname: e.target.value})}
              />
              <Input
                placeholder="Email"
                value={newClient.email}
                onChange={(e) => setNewClient({...newClient, email: e.target.value})}
                type="email"
              />
              <Input
                placeholder="Password"
                value={newClient.password}
                onChange={(e) => setNewClient({...newClient, password: e.target.value})}
                type="password"
              />
              <select
                value={newClient.role}
                onChange={(e) => setNewClient({...newClient, role: e.target.value})}
                className="border rounded-md px-3 py-2"
              >
                <option value="USER">CLIENT</option>
                <option value="ADMIN">ADMIN</option>
                <option value="LAWYER">LAWYER</option>
              </select>
            </div>
            <div className="flex space-x-2">
              <Button onClick={handleAddClient}>Save</Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}
          </div>
        </Card>
      )}

      {editClient && (
        <Card className="p-4 mb-4">
          <div className="flex flex-col space-y-4">
            <h2 className="text-lg font-semibold">Edit Client</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="First Name"
                value={editClient.firstname}
                onChange={(e) => setEditClient({...editClient, firstname: e.target.value})}
              />
              <Input
                placeholder="Last Name"
                value={editClient.lastname}
                onChange={(e) => setEditClient({...editClient, lastname: e.target.value})}
              />
              <Input
                placeholder="Email"
                value={editClient.email}
                onChange={(e) => setEditClient({...editClient, email: e.target.value})}
                type="email"
              />
              <Input
                placeholder="Password"
                value={editClient.password}
                onChange={(e) => setEditClient({...editClient, password: e.target.value})}
                type="password"
              />
              <select
                value={editClient.role}
                onChange={(e) => setEditClient({...editClient, role: e.target.value})}
                className="border rounded-md px-3 py-2"
              >
                <option value="USER">CLIENT</option>
                <option value="ADMIN">ADMIN</option>
                <option value="LAWYER">LAWYER</option>
              </select>
            </div>
            <div className="flex space-x-2">
              <Button onClick={handleUpdateClient}>Update</Button>
              <Button variant="outline" onClick={() => setEditClient(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}
          </div>
        </Card>
      )}

      <DataTable columns={columns} data={data} />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the client and remove their data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteClient} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}