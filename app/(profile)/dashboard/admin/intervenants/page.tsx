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
  createParticipant,
  getParticipantsByCase,
  updateParticipant,
  deleteParticipant,
  getAllParticipants,

} from "@/lib/admin";
import { ParticipantsType } from "@/lib/zod";

export type Participant = {
  id: string;
  type: ParticipantsType;
  name: string;
  role?: string;
  contact?: string;
  caseId?: string;
  case?: {
    title: string;
  };
};

export default function ParticipantsPage() {
  const [data, setData] = useState<Participant[]>([]);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [newParticipant, setNewParticipant] = useState<Omit<Participant, 'id'>>({ 
    type: ParticipantsType.LAWYER,
    name: '',
    role: '',
    contact: '',
    caseId: undefined
  });
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [editParticipantId, setEditParticipantId] = useState<string | null>(null);
  const [editParticipantData, setEditParticipantData] = useState<Participant | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [participantToDelete, setParticipantToDelete] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const participantsData = await getAllParticipants();
        setData(participantsData);
      } catch (error) {
        console.error("Error fetching participants:", error);
      }
    }
    fetchData();
  }, []);

  const handleAddParticipant = async () => {
    if (!newParticipant.name.trim()) return;
    setErrorMessage("");

    try {
      const newEntry = await createParticipant(newParticipant);
      setData((prevData) => [...prevData, newEntry]);
      setNewParticipant({ 
        type: ParticipantsType.LAWYER,
        name: '',
        role: '',
        contact: '',
        caseId: undefined
      });
      setShowForm(false);
    } catch (error) {
      console.error("Failed to add participant:", error);
      setErrorMessage("Failed to create participant. Please try again.");
    }
  };

  const handleUpdateParticipant = async () => {
    if (!editParticipantData?.name.trim()) return;

    try {
      const updatedParticipant = await updateParticipant(editParticipantId!, {
        type: editParticipantData.type,
        name: editParticipantData.name,
        role: editParticipantData.role,
        contact: editParticipantData.contact,
        caseId: editParticipantData.caseId
      });
      setData((prevData) =>
        prevData.map((participant) =>
          participant.id === editParticipantId ? updatedParticipant : participant
        )
      );
      setEditParticipantId(null);
      setEditParticipantData(null);
    } catch (error) {
      console.error("Failed to update participant:", error);
    }
  };

  const handleDeleteClick = (id: string) => {
    setParticipantToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteParticipant = async () => {
    if (!participantToDelete) return;

    try {
      await deleteParticipant(participantToDelete);
      setData((prevData) => prevData.filter((participant) => participant.id !== participantToDelete));
      setIsDeleteDialogOpen(false);
      setParticipantToDelete(null);
    } catch (error) {
      console.error("Failed to delete participant:", error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewParticipant(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditParticipantData(prev => ({
      ...(prev || {} as Participant),
      [name]: value
    }));
  };

  const columns: ColumnDef<Participant>[] = [
    {
      accessorKey: "type",
      header: "Type",
    },
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => row.original.role || '-'
    },
    {
      accessorKey: "contact",
      header: "Contact",
      cell: ({ row }) => row.original.contact || '-'
    },
    {
      accessorKey: "case.title",
      header: "Case",
      cell: ({ row }) => row.original.case?.title || '-'
    },
    {
      accessorKey: "actions",
      id: "actions",
      cell: ({ row }) => (
        <div className="flex space-x-2">
          <Button
            onClick={() => {
              setEditParticipantId(row.original.id);
              setEditParticipantData(row.original);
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
        <h1 className="text-2xl text-black dark:text-white font-bold">Participants</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Participant
        </Button>
      </div>

      {showForm && (
        <Card className="p-4 mb-4">
          <div className="flex flex-col space-y-4">
            <h2 className="text-lg font-semibold">New Participant</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select
                name="type"
                value={newParticipant.type}
                onChange={handleInputChange}
                className="border rounded p-2"
                required
              >
                {Object.values(ParticipantsType).map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}zo
              </select>
              <Input
                name="name"
                placeholder="Name*"
                value={newParticipant.name}
                onChange={handleInputChange}
                required
              />
              <Input
                name="role"
                placeholder="Role"
                value={newParticipant.role || ''}
                onChange={handleInputChange}
              />
              <Input
                name="contact"
                placeholder="Contact"
                value={newParticipant.contact || ''}
                onChange={handleInputChange}
              />
            </div>

            <div className="flex space-x-2 pt-2">
              <Button onClick={handleAddParticipant}>Save</Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}
          </div>
        </Card>
      )}

      {editParticipantId && editParticipantData && (
        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg shadow-md mb-4">
          <h2 className="text-xl font-semibold mb-4">Edit Participant</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              name="type"
              value={editParticipantData.type}
              onChange={handleEditInputChange}
              className="border rounded p-2"
              required
            >
              {Object.values(ParticipantsType).map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <Input
              name="name"
              value={editParticipantData.name}
              onChange={handleEditInputChange}
              placeholder="Name*"
              required
            />
            <Input
              name="role"
              value={editParticipantData.role || ''}
              onChange={handleEditInputChange}
              placeholder="Role"
            />
            <Input
              name="contact"
              value={editParticipantData.contact || ''}
              onChange={handleEditInputChange}
              placeholder="Contact"
            />
          </div>
          <div className="flex space-x-2 mt-4">
            <Button onClick={handleUpdateParticipant}>Save</Button>
            <Button
              variant="outline"
              onClick={() => {
                setEditParticipantId(null);
                setEditParticipantData(null);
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
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will permanently delete the participant.
              This operation cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteParticipant}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}