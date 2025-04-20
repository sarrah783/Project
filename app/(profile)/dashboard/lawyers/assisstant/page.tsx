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
import { getSession } from "@/lib/session";
import { createAssistant, deleteAssistant, getAllAssistants, toggleAssistant, updateAssistant } from "@/lib/lawyer";

export type Assistant = {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  isActive: boolean;
  userId: string;
};

type AssistantFormData = Omit<Assistant, 'id' | 'isActive' | 'userId'> & {
  password: string;
};

export default function AssistantsPage() {
  const [data, setData] = useState<Assistant[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [assistantToDelete, setAssistantToDelete] = useState<string | null>(null);
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [formData, setFormData] = useState<AssistantFormData>({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    password: "",
  });

  const [editData, setEditData] = useState<Assistant | null>(null);

  // Fetch data on mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const session = await getSession();
        if (!session?.user?.id) {
          throw new Error("Authentication required");
        }
        
        setLawyerId(session.user.id);
        const assistants = await getAllAssistants(session.user.id);
        setData(assistants);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (editData) {
      setEditData(prev => ({ ...prev!, [name]: value }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lawyerId) return;

    try {
      setIsLoading(true);
      setError(null);

      if (editData) {
        // Update existing assistant
        const updated = await updateAssistant(lawyerId, editData.id, {
          firstname: editData.firstname,
          lastname: editData.lastname,
          email: editData.email,
          phone: editData.phone,
        });
        setData(data.map(a => a.id === updated.id ? updated : a));
        setEditData(null);
      } else {
        // Create new assistant
        const created = await createAssistant(lawyerId, formData);
        setData([...data, created]);
        setFormData({
          firstname: "",
          lastname: "",
          email: "",
          phone: "",
          password: "",
        });
        setShowForm(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operation failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (id: string) => {
    if (!lawyerId) return;
    
    try {
      setIsLoading(true);
      const updated = await toggleAssistant(lawyerId, id);
      setData(data.map(a => a.id === updated.id ? updated : a));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to toggle status");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!assistantToDelete || !lawyerId) return;
    
    try {
      setIsLoading(true);
      await deleteAssistant(lawyerId, assistantToDelete);
      setData(data.filter(a => a.id !== assistantToDelete));
      setIsDeleteDialogOpen(false);
      setAssistantToDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setIsLoading(false);
    }
  };

  const columns: ColumnDef<Assistant>[] = [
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
      accessorKey: "phone",
      header: "Phone",
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <span className={row.original.isActive ? "text-green-500" : "text-red-500"}>
          {row.original.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleToggleStatus(row.original.id)}
            disabled={isLoading}
          >
            {row.original.isActive ? "Deactivate" : "Activate"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setEditData(row.original)}
            disabled={isLoading}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setAssistantToDelete(row.original.id);
              setIsDeleteDialogOpen(true);
            }}
            disabled={isLoading}
          >
            <Trash className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Assistants</h1>
        <Button onClick={() => setShowForm(true)} disabled={isLoading}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Assistant
        </Button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      {(showForm || editData) && (
        <Card className="mb-6 p-6">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <Input
                name="firstname"
                placeholder="First Name"
                value={editData ? editData.firstname : formData.firstname}
                onChange={handleInputChange}
                required
              />
              <Input
                name="lastname"
                placeholder="Last Name"
                value={editData ? editData.lastname : formData.lastname}
                onChange={handleInputChange}
                required
              />
              <Input
                name="email"
                type="email"
                placeholder="Email"
                value={editData ? editData.email : formData.email}
                onChange={handleInputChange}
                required
              />
              <Input
                name="phone"
                placeholder="Phone"
                value={editData ? editData.phone : formData.phone}
                onChange={handleInputChange}
                required
              />
              {!editData && (
                <Input
                  name="password"
                  type="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
              )}
            </div>
            <div className="flex space-x-2">
              <Button type="submit" disabled={isLoading}>
                {editData ? "Update" : "Create"} Assistant
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  setEditData(null);
                }}
                disabled={isLoading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <DataTable columns={columns} data={data} />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the assistant. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={isLoading}
            >
              {isLoading ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}