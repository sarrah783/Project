'use client'
import React, { useEffect, useState } from 'react'
import { DataTable } from '../../_components/table/data-table'
import { getLawyers } from '@/lib/user';
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { updateLawyerStatus } from "@/lib/user"


export type accounts = {
  id: string
  firstname: string
  lastname: string
  email: string
  documents: string[]
  website: string
  licensecode: string
  status: string
}

 const columns: ColumnDef<accounts>[] = [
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
    header: ({ column }) => {
      return (
        <button onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Email</button>
      )
    },
  },
  {
    accessorKey: "documents",
    header: "Documents",
    cell: ({ row }) => {
      const documents = row.getValue("documents") as string[];
      return (
        <div className="flex flex-col gap-1">
          {documents.map((url, index) => (
            <a 
              key={index}
              href={`http://localhost:4000${url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline"
            >
              Document {index + 1}
            </a>
          ))}
          {documents.length === 0 && "No documents"}
        </div>
      )
    },
  },
  {
    accessorKey: "website",
    header: "Website",
    cell: ({ row }) => row.getValue("website") || "N/A",
  },
  {
    accessorKey: "licensecode",
    header: "License Code",
    cell: ({ row }) => row.getValue("licensecode") || "N/A",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => row.getValue("status"),
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const lawyer = row.original;

      const handleAccept = async () => {
        try {
          await updateLawyerStatus(lawyer.id, "ACCEPTED");
        } catch (error) {
          console.error("Error updating status:", error);  
          
        }
      };
      
      const handleRefuse = async () => {
        try {
          await updateLawyerStatus(lawyer.id, "RFUSED");
        } catch (error) {
          console.error("Error updating status:", error);  
         
        }
      };
      

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={handleAccept}>
              Accepting
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleRefuse}>
              Refusing
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
]

export default function AccountPage() {

  const [data, setData] = useState<accounts[]>([]);
 

  useEffect(() => {
    async function fetchData() {
      try {
        const lawyersData = await getLawyers();
        setData(lawyersData);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }

    fetchData();
  }, []);



  return (
    <div className="container mx-auto py-10">
        <h1 className="text-2xl dark:text-white text-black font-bold ">Lawyers's Accounts</h1>
        <br></br>
      <DataTable columns={columns} data={data} />
    </div>
  );
}
