"use client";
import React, { useEffect, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Trash, PlusCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

import { DataTable } from "../../_components/table/data-table";
import { getAllLegalmatters, createLegalMatter, getAllCourtrooms, deleteMatters } from "@/lib/admin";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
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
type LegalMatter = {
  id: string;
  name: string;
  courtrooms: {
    id: string;
    name: string;
    number?: string; // Optionnel selon votre modèle
  }[];
};

export default function LegalMattersPage() {
  const [data, setData] = useState<LegalMatter[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [selectedCourtrooms, setSelectedCourtrooms] = useState<string[]>([]);
  const [courtrooms, setCourtrooms] = useState<{id: string, name: string}[]>([]);
  const [error, setError] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [matterToDelete, setMatterToDelete] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [matters, courtrooms] = await Promise.all([
          getAllLegalmatters(),
          getAllCourtrooms()
        ]);
        setData(matters);
        setCourtrooms(courtrooms);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError("Failed to load data");
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async () => {
    setError("");
    if (!name.trim()) return setError("Name is required");
    if (selectedCourtrooms.length === 0) return setError("Select at least one courtroom");

    try {
      const newMatter = await createLegalMatter({
        name,
        courtrooms: selectedCourtrooms
      });
      setData([newMatter, ...data]);
      resetForm();
    } catch (err) {
   
      console.error(err);
    }
  };

  const resetForm = () => {
    setName("");
    setSelectedCourtrooms([]);
    setShowForm(false);
    setError("");
  };

  const handleDelete = async () => {
    try {
      await deleteMatters(matterToDelete);
      setData(data.filter(m => m.id !== matterToDelete));
      setDeleteDialogOpen(false);
    } catch (err) {
      setError("Failed to delete");
      console.error(err);
    }
  };

  const columns: ColumnDef<LegalMatter>[] = [
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      id: "courtrooms",
      header: "Courtrooms",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.courtrooms?.map(c => (
            <span key={c.id} className="px-2 py-1 bg-gray-100 rounded-md text-sm">
              {c.name}
            </span>
          ))}
        </div>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setMatterToDelete(row.original.id);
            setDeleteDialogOpen(true);
          }}
        >
          <Trash className="h-4 w-4 text-red-500" />
        </Button>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Legal Matters</h1>
        <Button onClick={() => setShowForm(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Legal Matter
        </Button>
      </div>

      {showForm && (
        <Card className="p-4 mb-6">
          <div className="space-y-4">
            <div>
              <Label>Name *</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Legal matter name"
              />
            </div>

            <div>
              <Label>Courtrooms *</Label>
              <div className="space-y-2 mt-2 max-h-60 overflow-y-auto">
                {courtrooms.map(courtroom => (
                  <div key={courtroom.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`courtroom-${courtroom.id}`}
                      checked={selectedCourtrooms.includes(courtroom.id)}
                      onCheckedChange={(checked) => {
                        setSelectedCourtrooms(prev =>
                          checked
                            ? [...prev, courtroom.id]
                            : prev.filter(id => id !== courtroom.id)
                        );
                      }}
                    />
                    <Label htmlFor={`courtroom-${courtroom.id}`}>
                      {courtroom.name}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div className="flex space-x-2">
              <Button onClick={handleSubmit}>Save</Button>
              <Button variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}

      <DataTable columns={columns} data={data} />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm deletion</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All associated data will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}