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

import { 
  getAllCourtrooms,
  createCourtroom,
  updateCourtroom,
  deleteCourtroom,
  getCourtroomsByTribunal,
  getAllTribunals,

} from "@/lib/admin";
import { useParams } from "next/navigation";
import { DataTable } from "../../../_components/table/data-table";

export type Courtroom = {
  id: string;
  name: string;
  number: string;
  capacity?: number;
  features?: string[];
  tribunalId: string;
  tribunal?: {
    name: string;
  };
};

export default function CourtroomsPage() {
  const { tribunalId } = useParams();
  const [data, setData] = useState<Courtroom[]>([]);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [newCourtroom, setNewCourtroom] = useState<Omit<Courtroom, 'id'>>({ 
    name: '',
    number: '',
    tribunalId: tribunalId as string,
    capacity: undefined,
    features: []
  });
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [editCourtroomId, setEditCourtroomId] = useState<string | null>(null);
  const [editCourtroomData, setEditCourtroomData] = useState<Courtroom | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [courtroomToDelete, setCourtroomToDelete] = useState<string | null>(null);
  const [tribunals, setTribunals] = useState<{id: string, name: string}[]>([]);


  useEffect(() => {
    if (!tribunalId) { 
      getAllTribunals().then(data => setTribunals(data));
    }
  }, [tribunalId]);
  useEffect(() => {
    async function fetchData() {
      try {
        const courtroomsData = tribunalId 
          ? await getCourtroomsByTribunal(tribunalId as string)
          : await getAllCourtrooms();
        setData(courtroomsData);
      } catch (error) {
        console.error("Error fetching courtrooms:", error);
      }
    }
    fetchData();
  }, [tribunalId]);

  const handleAddCourtroom = async () => {
    if (!newCourtroom.name.trim() || !newCourtroom.number.trim()) return;
    setErrorMessage("");

    try {
      const newEntry = await createCourtroom({
        name: newCourtroom.name,
        number: newCourtroom.number,
        tribunalId: newCourtroom.tribunalId,
        capacity: newCourtroom.capacity,
        features: newCourtroom.features
      });
      setData((prevData) => [...prevData, newEntry]);
      setNewCourtroom({ 
        name: '',
        number: '',
        tribunalId: tribunalId as string,
        capacity: undefined,
        features: []
      });
      setShowForm(false);
    } catch (error) {
      console.error("Failed to add courtroom:", error);
      setErrorMessage("Failed to create courtroom. Please try again.");
    }
  };

  const handleUpdateCourtroom = async () => {
    if (!editCourtroomData?.name.trim() || !editCourtroomData?.number.trim()) return;

    try {
      const updatedCourtroom = await updateCourtroom(editCourtroomId!, {
        name: editCourtroomData.name,
        number: editCourtroomData.number,
        capacity: editCourtroomData.capacity,
        features: editCourtroomData.features
      });
      setData((prevData) =>
        prevData.map((courtroom) =>
          courtroom.id === editCourtroomId ? updatedCourtroom : courtroom
        )
      );
      setEditCourtroomId(null);
      setEditCourtroomData(null);
    } catch (error) {
      console.error("Failed to update courtroom:", error);
    }
  };

  const handleDeleteClick = (id: string) => {
    setCourtroomToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteCourtroom = async () => {
    if (!courtroomToDelete) return;

    try {
      await deleteCourtroom(courtroomToDelete);
      setData((prevData) => prevData.filter((courtroom) => courtroom.id !== courtroomToDelete));
      setIsDeleteDialogOpen(false);
      setCourtroomToDelete(null);
    } catch (error) {
      console.error("Failed to delete courtroom:", error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewCourtroom(prev => ({
      ...prev,
      [name]: name === "capacity" ? (value ? parseInt(value) : undefined) : value
    }));
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditCourtroomData(prev => ({
      ...(prev || {} as Courtroom),
      [name]: name === "capacity" ? (value ? parseInt(value) : undefined) : value
    }));
  };

  const handleFeaturesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const features = e.target.value.split(',').map(item => item.trim()).filter(Boolean);
    setNewCourtroom(prev => ({
      ...prev,
      features
    }));
  };

  const handleEditFeaturesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const features = e.target.value.split(',').map(item => item.trim()).filter(Boolean);
    setEditCourtroomData(prev => ({
      ...(prev || {} as Courtroom),
      features
    }));
  };

  const columns: ColumnDef<Courtroom>[] = [
    {
      accessorKey: "name",
      header: "Nom de la salle",
    },
    {
      accessorKey: "number",
      header: "Numéro",
    },
    {
      accessorKey: "capacity",
      header: "Capacité",
      cell: ({ row }: { row: { original: Courtroom } }) => row.original.capacity || '-'
    },
    {
      accessorKey: "features",
      header: "Équipements",
      cell: ({ row }: { row: { original: Courtroom } }) => row.original.features?.join(', ') || '-'
    },
    ...(tribunalId ? [] : [{
      accessorKey: "tribunal.name",
      header: "Tribunal",
      cell: ({ row }: { row: { original: Courtroom } }) => row.original.tribunal?.name || '-'
    }]),
    {
      accessorKey: "actions",
      id: "actions",
      cell: ({ row }: { row: { original: Courtroom } }) => (
        <div className="flex space-x-2">
          <Button
            onClick={() => {
              setEditCourtroomId(row.original.id);
              setEditCourtroomData(row.original);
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
        <h1 className="text-2xl text-black dark:text-white font-bold">
          {tribunalId ? "Salles d'audience" : "Gestion des salles d'audience"}
        </h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Ajouter une salle
        </Button>
      </div>

      {showForm && (
        <Card className="p-4 mb-4">
          <div className="flex flex-col space-y-4">
            <h2 className="text-lg font-semibold">Nouvelle salle d'audience</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                name="name"
                placeholder="Nom de la salle*"
                value={newCourtroom.name}
                onChange={handleInputChange}
                required
              />
              <Input
                name="number"
                placeholder="Numéro*"
                value={newCourtroom.number}
                onChange={handleInputChange}
                required
              />
              <Input
                name="capacity"
                type="number"
                placeholder="Capacité"
                value={newCourtroom.capacity || ''}
                onChange={handleInputChange}
              />
              <Input
                placeholder="Équipements (séparés par des virgules)"
                value={newCourtroom.features?.join(', ') || ''}
                onChange={handleFeaturesChange}
              />
          
          
          {!tribunalId && (
            <select
              name="tribunalId"
              value={newCourtroom.tribunalId}
              onChange={(e) => setNewCourtroom(prev => ({
                ...prev,
                tribunalId: e.target.value
              }))}
              className="border rounded p-2"
              required
            >
              <option value="">Sélectionner un tribunal</option>
              {tribunals.map(tribunal => (
                <option key={tribunal.id} value={tribunal.id}>
                  {tribunal.name}
                </option>
              ))}
            </select>
          )}
        
            </div>

            <div className="flex space-x-2 pt-2">
              <Button onClick={handleAddCourtroom}>Enregistrer</Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}
          </div>
        </Card>
      )}

      {editCourtroomId && editCourtroomData && (
        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg shadow-md mb-4">
          <h2 className="text-xl font-semibold mb-4">Modifier la salle d'audience</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              name="name"
              value={editCourtroomData.name}
              onChange={handleEditInputChange}
              placeholder="Nom de la salle*"
              required
            />
            <Input
              name="number"
              value={editCourtroomData.number}
              onChange={handleEditInputChange}
              placeholder="Numéro*"
              required
            />
            <Input
              name="capacity"
              type="number"
              value={editCourtroomData.capacity || ''}
              onChange={handleEditInputChange}
              placeholder="Capacité"
            />
            <Input
              placeholder="Équipements (séparés par des virgules)"
              value={editCourtroomData.features?.join(', ') || ''}
              onChange={handleEditFeaturesChange}
            />
                {!tribunalId && (
      <select
        name="tribunalId"
        value={editCourtroomData.tribunalId}
        onChange={(e) => setEditCourtroomData(prev => ({
          ...(prev || {} as Courtroom),
          tribunalId: e.target.value
        }))}
        className="border rounded p-2"
        required
      >
        <option value="">Sélectionner un tribunal</option>
        {tribunals.map(tribunal => (
          <option key={tribunal.id} value={tribunal.id}>
            {tribunal.name}
          </option>
        ))}
      </select>
    )}
          </div>
          <div className="flex space-x-2 mt-4">
            <Button onClick={handleUpdateCourtroom}>Enregistrer</Button>
            <Button
              variant="outline"
              onClick={() => {
                setEditCourtroomId(null);
                setEditCourtroomData(null);
              }}
            >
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
              Cette action supprimera définitivement la salle d'audience.
              Cette opération est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCourtroom}
              className="bg-red-600 hover:bg-red-700"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}