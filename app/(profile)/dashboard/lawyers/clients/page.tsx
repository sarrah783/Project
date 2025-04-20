'use client'

import React, { useEffect, useState } from 'react'
import { DataTable } from '../../_components/table/data-table'
import { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash, PlusCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getSession } from '@/lib/session'
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import { BACKEND_URL } from '@/lib/constants' // Assurez-vous d'avoir cette constante
import { createclient, getAllClients } from '@/lib/lawyer'

export type Client = {
  id: string;
    firstname: string;
    lastname: string;
    email: string;
    phone: string;
    cin: string
    dateOfBirth: string
    address: string
    profession: string
    userId: string;
}

const columns: ColumnDef<Client>[] = [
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
    accessorKey: "profession",
    header: "Profession",
  },
  {
    accessorKey: "cin",
    header: "CIN",
  },
  {
    accessorKey: "address",
    header: "Address",
  },
  {
    accessorKey: "dateOfBirth",
    header: "Date of Birth",
    cell: ({ row }) => {
      try {
        const dateStr = row.original.dateOfBirth;
        if (!dateStr) return 'N/A';
        
        const date = new Date(dateStr);
        return isNaN(date.getTime()) ? 'Invalid date' : date.toLocaleDateString();
      } catch (e) {
        return 'Date error';
      }
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const [isLoading, setIsLoading] = useState(false)
      const client = row.original
      
      const handleEdit = () => {
        // Implémentez la logique d'édition ici
      }
      
      const handleDelete = () => {
        // Implémentez la logique de suppression ici
      }

      return (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleEdit}
            disabled={isLoading}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={isLoading}
          >
            <Trash className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      )
    },
  },
]

export default function ClientPage() {
  const [data, setData] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    email: '',
    phone: '',
    password: '',
    cin: '',
    dateOfBirth: '',
    address: '',
    profession: '',
  })
  const [clientToDelete, setClientToDelete] = useState<string | null>(null)

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const session = await getSession();
        console.log("Session:", session); // Vérifiez la session
        
        if (!session?.user?.id) {
          throw new Error("User not authenticated");
        }
        
        const clients = await getAllClients(session.user.id);
        console.log("Clients après mapping:", clients); // Vérifiez les données transformées
        
        setData(clients);
      } catch (err) {
        console.error("Détails de l'erreur:", err);
        setError(err instanceof Error ? err.message : "An unknown error occurred");
      } finally {
        setIsLoading(false);
      }
    };
  
    fetchClients();
  }, []);
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const session = await getSession()
      if (!session?.user?.id) throw new Error("User not authenticated")
      
      await createclient(session.user.id, formData)
      const updatedClients = await getAllClients(session.user.id)
      setData(updatedClients)
      setFormData({
        firstname: '',
        lastname: '',
        email: '',
        phone: '',
        password: '',
        cin: '',
        dateOfBirth: '',
        address: '',
        profession: '',
      })
      setShowForm(false)
    } catch (err: any) {
      setError(err.message || "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!clientToDelete) return
    
    setIsLoading(true)
    try {
      const session = await getSession()
      if (!session?.user?.id) throw new Error("User not authenticated")
      
      // Implémentez la suppression ici
      // await deleteClient(session.user.id, clientToDelete)
      
      const updatedClients = await getAllClients(session.user.id)
      setData(updatedClients)
      setIsDeleteDialogOpen(false)
      setClientToDelete(null)
    } catch (err: any) {
      setError(err.message || "Failed to delete client")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Clients</h1>
        <Button onClick={() => setShowForm(true)} disabled={isLoading}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add client
        </Button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      {showForm && (
        <Card className="mb-6 p-6">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <Input
                name="firstname"
                placeholder="First Name"
                value={formData.firstname}
                onChange={handleInputChange}
                required
              />
              <Input
                name="lastname"
                placeholder="Last Name"
                value={formData.lastname}
                onChange={handleInputChange}
                required
              />
              <Input
                name="email"
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
              <Input
                name="phone"
                placeholder="Phone"
                value={formData.phone}
                onChange={handleInputChange}
              />
              <Input
                name="cin"
                placeholder="CIN"
                value={formData.cin}
                onChange={handleInputChange}
              />
              <Input
                name="dateOfBirth"
                type="date"
                placeholder="Date of Birth"
                value={formData.dateOfBirth}
                onChange={handleInputChange}
              />
              <Input
                name="address"
                placeholder="Address"
                value={formData.address}
                onChange={handleInputChange}
              />
              <Input
                name="profession"
                placeholder="Profession"
                value={formData.profession}
                onChange={handleInputChange}
              />
              <Input
                name="password"
                type="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="flex space-x-2">
              <Button type="submit" disabled={isLoading}>
                Create Client
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <DataTable columns={columns} data={data}  />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the client. This action cannot be undone.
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
  )
}