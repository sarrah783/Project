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
import { getcategories, createCategory, updateCategory, deleteCategory } from "@/lib/admin";

export type Category = {
  id: string;
  name: string;
};

export default function CategoriesPage() {
  const [data, setData] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [newCategory, setNewCategory] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [editCategoryId, setEditCategoryId] = useState<string | null>(null);
  const [editCategoryName, setEditCategoryName] = useState<string>("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const categoriesData = await getcategories();
        setData(categoriesData);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    }
    fetchData();
  }, []);

  const handleAddCategory = async () => {
    if (newCategory.trim() === "") return;
    setErrorMessage("");

    try {
      const newEntry = await createCategory(newCategory);
      setData((prevData) => [...prevData, newEntry]);
      setNewCategory("");
      setShowForm(false);
    } catch (error) {
      console.error("Failed to add category:", error);
      setErrorMessage("Category name already exists.");
    }
  };

  const handleUpdateCategory = async () => {
    if (!editCategoryName.trim()) return;

    try {
      const updatedCategory = await updateCategory(editCategoryId!, editCategoryName.trim());
      setData((prevData) =>
        prevData.map((category) =>
          category.id === editCategoryId ? { ...category, name: updatedCategory.name } : category
        )
      );
      setEditCategoryId(null);
      setEditCategoryName("");
    } catch (error) {
      console.error("Failed to update category:", error);
    }
  };

  const handleDeleteClick = (id: string) => {
    setCategoryToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return;

    try {
      await deleteCategory(categoryToDelete);
      setData((prevData) => prevData.filter((category) => category.id !== categoryToDelete));
      setIsDeleteDialogOpen(false);
      setCategoryToDelete(null);
    } catch (error) {
      console.error("Failed to delete category:", error);
    }
  };

  const columns: ColumnDef<Category>[] = [
    {
      accessorKey: "id",
      header: "ID",
    },
    {
      accessorKey: "name",
      header: "Category Name",
    },
    {
      accessorKey: "actions",
      id: "actions",
      cell: ({ row }) => (
        <div className="flex space-x-2">
          <Button
            onClick={() => {
              setEditCategoryId(row.original.id);
              setEditCategoryName(row.original.name);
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
        <h1 className="text-2xl text-black dark:text-white font-bold">Categories</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      {showForm && (
        <Card className="p-4 mb-4">
          <div className="flex flex-col space-y-2">
            <div className="flex space-x-2">
              <Input
                placeholder="Category Name"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleAddCategory}>Save</Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}
          </div>
        </Card>
      )}

      {/* Inline Edit Section */}
      {editCategoryId && (
        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg shadow-md mb-4">
          <h2 className="text-xl font-semibold">Edit Category</h2>
          <div className="flex space-x-2 mt-4">
            <Input
              value={editCategoryName}
              onChange={(e) => setEditCategoryName(e.target.value)}
              className="flex-1"
              placeholder="Edit category name"
            />
            <Button onClick={handleUpdateCategory}>Save</Button>
            <Button variant="outline" onClick={() => setEditCategoryId(null)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <DataTable columns={columns} data={data} />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the category and remove its data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCategory} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}