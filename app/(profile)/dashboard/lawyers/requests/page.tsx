'use client'

import React, { useEffect, useState } from 'react'
import { DataTable } from '../../_components/table/data-table'
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getClientRequestsForLawyer, updateClientRequestStatus } from "@/lib/client"
import { getSession } from '@/lib/session'

export type ClientRequest = {
    id: string
    message: string
    status: string
    client: {
      user: {
        firstname: string
        lastname: string
        email: string
      }
    }
  }
  

const columns: ColumnDef<ClientRequest>[] = [
  {
    accessorKey: "client.firstname",
    header: "First Name",
    cell: ({ row }) => row.original.client.user.firstname,
  },
  {
    accessorKey: "client.lastname",
    header: "Last Name",
    cell: ({ row }) => row.original.client.user.lastname,
  },
  {
    accessorKey: "client.email",
    header: "Email",
    cell: ({ row }) => row.original.client.user.email,
  },
  {
    accessorKey: "message",
    header: "Message",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => row.getValue("status"),
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const request = row.original

      const handleAccept = async () => {
        try {
          await updateClientRequestStatus({ requestId: request.id, status: "ACCEPTED" })
          alert("Demande acceptée !")
          location.reload()
        } catch (error) {
          console.error("Erreur acceptation :", error)
        }
      }

      const handleRefuse = async () => {
        try {
          await updateClientRequestStatus({ requestId: request.id, status: "REFUSED" })
          alert("Demande refusée.")
          location.reload()
        } catch (error) {
          console.error("Erreur refus :", error)
        }
      }
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={handleAccept}>Accepter</DropdownMenuItem>
            <DropdownMenuItem onClick={handleRefuse}>Refuser</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]

export default function ClientRequestsPage() {
  const [data, setData] = useState<ClientRequest[]>([])
  const [lawyerId, setLawyerId] = useState<string | null>(null)

  useEffect(() => {
    async function fetchSessionAndRequests() {
      try {
        const session = await getSession()
        if (session?.user?.id) {
          setLawyerId(session.user.id)
          const requests = await getClientRequestsForLawyer()
          setData(requests)
        }
      } catch (error) {
        console.error("Erreur récupération des demandes:", error)
      }
    }

    fetchSessionAndRequests()
  }, [])

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-2xl dark:text-white text-black font-bold">Client Requests</h1>
      <br />
      <DataTable columns={columns} data={data} />
    </div>
  )
}
