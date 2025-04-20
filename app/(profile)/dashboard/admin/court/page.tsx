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
import { DataTable } from "../../_components/table/data-table";
import { 
  getAllTribunals, 
  createTribunal, 
  updateTribunal, 
  deleteTribunal 
} from "@/lib/admin";

export type Tribunal = {
  id: string;
  name: string;
  description?: string;
  address?: {
    street?: string;
    city?: string;
    postalCode?: string;
    country?: string;
  };
  courtrooms?: {
    id: string;
    name: string;
    number: string;
  }[];
};

export default function TribunalsPage() {
  const [data, setData] = useState<Tribunal[]>([]);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [newTribunal, setNewTribunal] = useState<Omit<Tribunal, 'id'>>({ 
    name: '',
    description: '',
    address: {
      street: '',
      city: '',
      postalCode: '',
      country: ''
    }
  });
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [editTribunalId, setEditTribunalId] = useState<string | null>(null);
  const [editTribunalData, setEditTribunalData] = useState<Tribunal | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [tribunalToDelete, setTribunalToDelete] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const tribunalsData = await getAllTribunals();
        setData(tribunalsData);
      } catch (error) {
        console.error("Error fetching tribunals:", error);
      }
    }
    fetchData();
  }, []);

  const handleAddTribunal = async () => {
    if (!newTribunal.name.trim()) return;
    setErrorMessage("");

    try {
      const newEntry = await createTribunal(newTribunal);
      setData((prevData) => [...prevData, newEntry]);
      setNewTribunal({ 
        name: '',
        description: '',
        address: {
          street: '',
          city: '',
          postalCode: '',
          country: ''
        }
      });
      setShowForm(false);
    } catch (error) {
      console.error("Failed to add tribunal:", error);
      setErrorMessage("Failed to create tribunal. Please try again.");
    }
  };

  const handleUpdateTribunal = async () => {
    if (!editTribunalData?.name.trim()) return;
    try {
      const updateData = {
        name: editTribunalData.name,
        description: editTribunalData.description,
        address: {
          street: editTribunalData.address?.street,
          city: editTribunalData.address?.city,
          postalCode: editTribunalData.address?.postalCode,
          country: editTribunalData.address?.country,
        }
      };
  
      const updatedTribunal = await updateTribunal(editTribunalId!, updateData);
      setData((prevData) =>
        prevData.map((tribunal) =>
          tribunal.id === editTribunalId ? updatedTribunal : tribunal
        )
      );
      setEditTribunalId(null);
      setEditTribunalData(null);
    } catch (error) {
      console.error("Failed to update tribunal:", error);
    }
  };

  const handleDeleteClick = (id: string) => {
    setTribunalToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteTribunal = async () => {
    if (!tribunalToDelete) return;

    try {
      await deleteTribunal(tribunalToDelete);
      setData((prevData) => prevData.filter((tribunal) => tribunal.id !== tribunalToDelete));
      setIsDeleteDialogOpen(false);
      setTribunalToDelete(null);
    } catch (error) {
      console.error("Failed to delete tribunal:", error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewTribunal(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewTribunal(prev => ({
      ...prev,
      address: {
        ...prev.address,
        [name]: value
      }
    }));
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditTribunalData(prev => ({
      ...(prev || {} as Tribunal),
      [name]: value
    }) as Tribunal);
  };

  const handleEditAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditTribunalData(prev => ({
      ...(prev || {} as Tribunal),
      address: {
        ...(prev?.address || {}),
        [name]: value
      }
    }) as Tribunal);
  };

  const columns: ColumnDef<Tribunal>[] = [
    {
      accessorKey: "name",
      header: "Nom du tribunal",
    },
    {
      accessorKey: "description",
      header: "Description",
    },
    {
      accessorKey: "address.city",
      header: "Ville",
      cell: ({ row }) => row.original.address?.city || '-'
    },
    {
      accessorKey: "address.postalCode",
      header: "Code postal",
      cell: ({ row }) => row.original.address?.postalCode || '-'
    },
    {
      accessorKey: "courtrooms",
      header: "Salles",
      cell: ({ row }) => row.original.courtrooms?.length || 0
    },
    {
      accessorKey: "actions",
      id: "actions",
      cell: ({ row }) => (
        <div className="flex space-x-2">
          <Button
            onClick={() => {
              setEditTribunalId(row.original.id);
              setEditTribunalData(row.original);
            }}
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
        <h1 className="text-2xl text-black dark:text-white font-bold">Gestion des tribunaux</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Ajouter un tribunal
        </Button>
      </div>

      {showForm && (
        <Card className="p-4 mb-4">
          <div className="flex flex-col space-y-4">
            <h2 className="text-lg font-semibold">Informations du tribunal</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                name="name"
                placeholder="Nom du tribunal*"
                value={newTribunal.name}
                onChange={handleInputChange}
                required
              />
              <Input
                name="description"
                placeholder="Description"
                value={newTribunal.description}
                onChange={handleInputChange}
              />
            </div>

            <h2 className="text-lg font-semibold pt-4">Adresse</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                name="street"
                placeholder="Rue"
                value={newTribunal.address?.street || ''}
                onChange={handleAddressChange}
              />
              <Input
                name="city"
                placeholder="Ville"
                value={newTribunal.address?.city || ''}
                onChange={handleAddressChange}
              />
              <Input
                name="postalCode"
                placeholder="Code postal"
                value={newTribunal.address?.postalCode || ''}
                onChange={handleAddressChange}
              />
              <Input
                name="country"
                placeholder="Pays"
                value={newTribunal.address?.country || ''}
                onChange={handleAddressChange}
              />
            </div>

            <div className="flex space-x-2 pt-4">
              <Button onClick={handleAddTribunal}>Enregistrer</Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}
          </div>
        </Card>
      )}

      {editTribunalId && editTribunalData && (
        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg shadow-md mb-4">
          <h2 className="text-xl font-semibold mb-4">Modifier le tribunal</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <Input
              name="name"
              value={editTribunalData.name}
              onChange={handleEditInputChange}
              placeholder="Nom du tribunal*"
              required
            />
            <Input
              name="description"
              value={editTribunalData.description || ''}
              onChange={handleEditInputChange}
              placeholder="Description"
            />
          </div>

          <h3 className="text-lg font-medium mb-2">Adresse</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              name="street"
              value={editTribunalData.address?.street || ''}
              onChange={handleEditAddressChange}
              placeholder="Rue"
            />
            <Input
              name="city"
              value={editTribunalData.address?.city || ''}
              onChange={handleEditAddressChange}
              placeholder="Ville"
            />
            <Input
              name="postalCode"
              value={editTribunalData.address?.postalCode || ''}
              onChange={handleEditAddressChange}
              placeholder="Code postal"
            />
            <Input
              name="country"
              value={editTribunalData.address?.country || ''}
              onChange={handleEditAddressChange}
              placeholder="Pays"
            />
          </div>

          <div className="flex space-x-2 mt-4">
            <Button onClick={handleUpdateTribunal}>Enregistrer</Button>
            <Button variant="outline" onClick={() => {
              setEditTribunalId(null);
              setEditTribunalData(null);
            }}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <DataTable columns={columns} data={data} />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action supprimera le tribunal, son adresse et toutes les salles d'audience associées.
              Cette opération est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteTribunal} className="bg-red-600 hover:bg-red-700">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}