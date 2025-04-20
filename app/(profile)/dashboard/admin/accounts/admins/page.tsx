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
import { getadmin, updateUser } from "@/lib/user";


export type Admin = {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role:string;
};

export default function AdminsPage() {
  const [data, setData] = useState<Admin[]>([]);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [adminToDelete, setAdminToDelete] = useState<string | null>(null);

  const [newAdmin, setNewAdmin] = useState<Omit<Admin, 'id'>>({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
    role: "ADMIN", 
  });

  const [editAdmin, setEditAdmin] = useState<Admin | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const adminsData = await getadmin();
        setData(adminsData);
      } catch (error) {
        console.error("Error fetching admins:", error);
      }
    }
    fetchData();
  }, []);

  const handleAddAdmin = async () => {
    if (!newAdmin.firstname || !newAdmin.lastname || !newAdmin.email || !newAdmin.password) {
      setErrorMessage("Please fill all required fields");
      return;
    }
    setErrorMessage("");

    try {
  
      setNewAdmin({
        firstname: "",
        lastname: "",
        email: "",
        password: "",
        role: "ADMIN",
      });
      setShowForm(false);
    } catch (error) {
      console.error("Failed to add admin:", error);
      setErrorMessage("Failed to add admin. Please try again.");
    }
  };

  const handleUpdateAdmin = async () => {
    if (!editAdmin) return;

    try {
      const updatedAdmin = await updateUser(editAdmin.id, editAdmin);
      setEditAdmin(null);
    } catch (error) {
      console.error("Failed to update admin:", error);
      setErrorMessage("Failed to update admin. Please try again.");
    }
  };

  const handleDeleteClick = (id: string) => {
    setAdminToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteAdmin = async () => {
    if (!adminToDelete) return;

    try {
  
      setData(prevData => prevData.filter(admin => admin.id !== adminToDelete));
      setIsDeleteDialogOpen(false);
      setAdminToDelete(null);
    } catch (error) {
      console.error("Failed to delete admin:", error);
    }
  };

  const columns: ColumnDef<Admin>[] = [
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
            onClick={() => setEditAdmin(row.original)}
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
        <h1 className="text-2xl text-black dark:text-white font-bold">Admins</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Admin
        </Button>
      </div>

      {showForm && (
        <Card className="p-4 mb-4">
          <div className="flex flex-col space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="First Name"
                value={newAdmin.firstname}
                onChange={(e) => setNewAdmin({...newAdmin, firstname: e.target.value})}
              />
              <Input
                placeholder="Last Name"
                value={newAdmin.lastname}
                onChange={(e) => setNewAdmin({...newAdmin, lastname: e.target.value})}
              />
              <Input
                placeholder="Email"
                value={newAdmin.email}
                onChange={(e) => setNewAdmin({...newAdmin, email: e.target.value})}
                type="email"
              />
              <Input
                placeholder="Password"
                value={newAdmin.password}
                onChange={(e) => setNewAdmin({...newAdmin, password: e.target.value})}
                type="password"
              />
              <select
                value={newAdmin.role}
                onChange={(e) => setNewAdmin({...newAdmin, role: e.target.value })}
                className="border rounded-md px-3 py-2"
              >
               <option value="USER">CLIENT</option>
                <option value="ADMIN">ADMIN</option>
                <option value="LAWYER">LAWYER</option>
              </select>
            </div>
            <div className="flex space-x-2">
              <Button onClick={handleAddAdmin}>Save</Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}
          </div>
        </Card>
      )}

      {editAdmin && (
        <Card className="p-4 mb-4">
          <div className="flex flex-col space-y-4">
            <h2 className="text-lg font-semibold">Edit Admin</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="First Name"
                value={editAdmin.firstname}
                onChange={(e) => setEditAdmin({...editAdmin, firstname: e.target.value})}
              />
              <Input
                placeholder="Last Name"
                value={editAdmin.lastname}
                onChange={(e) => setEditAdmin({...editAdmin, lastname: e.target.value})}
              />
              <Input
                placeholder="Email"
                value={editAdmin.email}
                onChange={(e) => setEditAdmin({...editAdmin, email: e.target.value})}
                type="email"
              />
              <Input
                placeholder="Password"
                value={editAdmin.password}
                onChange={(e) => setEditAdmin({...editAdmin, password: e.target.value})}
                type="password"
              />
              <select
                value={editAdmin.role}
                onChange={(e) => setEditAdmin({...editAdmin, role: e.target.value })}
                className="border rounded-md px-3 py-2"
              >
               <option value="USER">CLIENT</option>
                <option value="ADMIN">ADMIN</option>
                <option value="LAWYER">LAWYER</option>
              </select>
            </div>
            <div className="flex space-x-2">
              <Button onClick={handleUpdateAdmin}>Update</Button>
              <Button variant="outline" onClick={() => setEditAdmin(null)}>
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
              This action cannot be undone. This will permanently delete the admin and remove their data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAdmin} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}