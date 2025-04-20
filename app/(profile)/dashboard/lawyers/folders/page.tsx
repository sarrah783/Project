'use client'

import React, { useEffect, useState } from 'react'
import { getSession } from '@/lib/session'
import { Button } from '@/components/ui/button'

import { getAllCases } from '@/lib/lawyer'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { Trash2, FileText, ListChecks, Calendar, FileStack } from 'lucide-react'
import Link from 'next/link'
import CreateCaseForm from './CreateCaseForm '

export type Case = {
  id: string;
  numbercase: string;
  title: string;
  type: string;
  status: 'pending' | 'open' | 'inprocess' | 'finished' | 'sidebar';
  createdAt: string;
  client: string;
  content?: string;
}

const statusColumns = [
  { id: 'pending', title: 'Pending', color: 'bg-gray-200' },
  { id: 'open', title: 'Open', color: 'bg-gray-200' },
  { id: 'inprocess', title: 'In Process', color: 'bg-gray-200' },
  { id: 'finished', title: 'Finished', color: 'bg-gray-200' }
]

export default function LawyerCasesPage() {
  const [cases, setCases] = useState<Case[]>([])
  const [filteredCases, setFilteredCases] = useState<Case[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedCase, setSelectedCase] = useState<Case | null>(null)

  const fetchCases = async () => {
    try {
      const session = await getSession()
      if (!session?.user?.id) throw new Error("User not authenticated")
      
      let fetchedCases = await getAllCases(session.user.id)
      
      fetchedCases = fetchedCases.map(caseItem => ({
        ...caseItem,
        id: caseItem.id,
        status: caseItem.status || 'sidebar'
      }))

      setCases(fetchedCases)
      setFilteredCases(fetchedCases)
    } catch (err: any) {
      setError(err.message || "Failed to fetch cases")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCases()
  }, [refreshKey])

  useEffect(() => {
    const results = cases.filter(caseItem =>
      caseItem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      caseItem.numbercase.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredCases(results)
  }, [searchTerm, cases])

  const handleCaseCreated = () => {
    setShowCreateForm(false)
    setRefreshKey(prev => prev + 1)
  }

  const onDragEnd = async (result: DropResult) => {
    if (!result.destination) return

    const { source, destination, draggableId } = result
    
    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return
    }

    try {
      const updatedCases = [...cases]
      const caseIndex = updatedCases.findIndex(c => c.id === draggableId)
      
      if (caseIndex === -1) return

      if (destination.droppableId === 'trash') {
        updatedCases[caseIndex] = {
          ...updatedCases[caseIndex],
          status: 'sidebar'
        }
      } 
      else if (destination.droppableId !== 'sidebar') {
        const newStatus = destination.droppableId as Case['status']
        updatedCases[caseIndex] = {
          ...updatedCases[caseIndex],
          status: newStatus
        }
      
      }

      setCases(updatedCases)
    } catch (err) {
      console.error('Drag and drop error:', err)
      fetchCases()
      setError("Failed to update case status")
    }
  }

  const getCasesByStatus = (status: Case['status']) => {
    return filteredCases.filter(caseItem => caseItem.status === status)
  }

  return (
    <div className="flex h-screen ">
      <DragDropContext onDragEnd={onDragEnd}>
        {/* Left Sidebar */}
        <div className="w-64 border-r p-4 flex flex-col ">
          <div className="mb-4">
            <h2 className="text-xl font-bold mb-4">Dossiers</h2>
            <Input
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>

          <Droppable droppableId="sidebar">
            {(provided) => (
              <ScrollArea className="flex-1">
                <div 
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="space-y-2"
                >
                  {filteredCases
                    .filter(caseItem => caseItem.status === 'sidebar')
                    .map((caseItem, index) => (
                      <Draggable 
                        key={caseItem.id} 
                        draggableId={caseItem.id}
                        index={index}
                      >
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${
                              selectedCase?.id === caseItem.id ? 'bg-blue-50 border-blue-200' : ''
                            }`}
                            onClick={() => setSelectedCase(caseItem)}
                          >
                            <div className="font-medium text-sm">{caseItem.numbercase}</div>
                            <div className="text-sm truncate">{caseItem.title}</div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                  {provided.placeholder}
                </div>
              </ScrollArea>
            )}
          </Droppable>

          <div className="mt-4">
            <Button 
              onClick={() => setShowCreateForm(true)}
              className="w-full"
              size="sm"
            >
              + Nouveau Dossier
            </Button>
          </div>
        </div>

        <div className="flex-1 p-6 overflow-auto flex flex-col">
          <div className="grid grid-cols-4 gap-4 mb-4">
            {statusColumns.map(column => (
              <Droppable key={column.id} droppableId={column.id}>
                {(provided) => (
                  <div 
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`rounded-lg ${column.color}`}
                  >
                    <div className="p-3 sticky top-0 z-10 bg-opacity-90">
                      <h3 className="font-semibold text-center">
                        {column.title} ({getCasesByStatus(column.id as Case['status']).length})
                      </h3>
                    </div>
                    
                    <ScrollArea className="h-[calc(100vh-250px)] p-2">
                      <div className="space-y-2">
                        {getCasesByStatus(column.id as Case['status']).map((caseItem, index) => (
                          <Draggable 
                            key={caseItem.id} 
                            draggableId={caseItem.id} 
                            index={index}
                          >
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`p-3 bg-white rounded border shadow-sm hover:shadow-md transition-shadow ${
                                  selectedCase?.id === caseItem.id ? 'ring-2 ring-blue-500' : ''
                                }`}
                                onClick={() => setSelectedCase(caseItem)}
                              >
                                <div className="font-medium text-sm">{caseItem.numbercase}</div>
                                <div className="text-sm">{caseItem.title}</div>
                                <div className="text-xs text-gray-500 mt-1">
                                  {caseItem.client}
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    </ScrollArea>
                  </div>
                )}
              </Droppable>
            ))}
          </div>

          <Droppable droppableId="trash">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="mt-auto p-4 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 hover:border-red-300 transition-colors"
              >
                <div className="flex items-center gap-2 text-gray-500 hover:text-red-500">
                  <Trash2 className="w-5 h-5" />
                  <span>Déposer ici pour retourner à la sidebar</span>
                </div>
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>

 
        {selectedCase && (
  <div className="w-80 border-l p-4 flex flex-col">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-xl font-bold">Détails du dossier</h2>
      <button 
        onClick={() => setSelectedCase(null)}
        className="text-gray-500 hover:text-gray-700"
      >
        ✕
      </button>
    </div>

    <div className="mb-6">
      <h3 className="font-semibold text-lg">{selectedCase.numbercase}</h3>
      <p className="text-gray-700">{selectedCase.title}</p>
      <p className="text-sm text-gray-500 mt-1">Client: {selectedCase.client}</p>
      <p className="text-sm text-gray-500">Créé le: {new Date(selectedCase.createdAt).toLocaleDateString()}</p>
    </div>

    <div className="space-y-3">
      <Link 
        href={`/dashboard/lawyers/folders/${encodeURIComponent(selectedCase.numbercase)}/details`}
        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <FileText className="w-5 h-5 text-blue-600" />
        <span>Détails du dossier</span>
      </Link>

      <Link 
        href={`/dashboard/lawyers/folders/${encodeURIComponent(selectedCase.numbercase)}/procedures`}
        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <ListChecks className="w-5 h-5 text-green-600" />
        <span>Procédures</span>
      </Link>

      <Link 
        href={`/dashboard/lawyers/folders/${selectedCase.numbercase}/documents`}
        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <FileStack className="w-5 h-5 text-orange-600" />
        <span>Documents</span>
      </Link>

      <Link 
        href={`/dashboard/lawyers/folders/${selectedCase.numbercase}/events`}
        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <Calendar className="w-5 h-5 text-purple-600" />
        <span>Événements</span>
      </Link>
    </div>
  </div>
)}
      </DragDropContext>

 
      {showCreateForm && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Nouveau Dossier</h2>
        <button 
          onClick={() => setShowCreateForm(false)}
          className="text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>
      <CreateCaseForm 
        onSuccess={() => {
          setShowCreateForm(false);
          setRefreshKey(prev => prev + 1);
        }}
        onCancel={() => setShowCreateForm(false)}
      />
    </div>
  </div>
)}
    </div>
  )
}