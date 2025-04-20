'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Loader, FileText, Edit, User, Notebook, Calendar, Eye, EyeOff } from 'lucide-react'
import { getCaseDetailsByNumbercase } from '@/lib/lawyer'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { PDFDownloadLink } from '@react-pdf/renderer'
import { ContractDocument } from './contractdocuments'

export default function CaseDetailsPage() {
  const { numbercase } = useParams()
  const [caseDetails, setCaseDetails] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getCaseDetailsByNumbercase(numbercase as string)
        setCaseDetails(data)
      } catch (err: any) {
        setError(err.message || 'Failed to load case')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [numbercase])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center space-y-2">
          <Loader className="animate-spin h-8 w-8 mx-auto text-gray-400" />
          <p className="text-gray-500">Loading case details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center space-y-4 max-w-md p-6 border rounded-lg">
          <p className="text-red-500 font-medium">{error}</p>
          <Button 
            variant="outline" 
            onClick={() => window.location.reload()}
            className="border-gray-300"
          >
            Retry
          </Button>
        </div>
      </div>
    )
  }

  if (!caseDetails) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center p-6 border rounded-lg">
          <p className="text-gray-500">Case not found</p>
        </div>
      </div>
    )
  }

  const { title, description, nature, client, notes, status, createdAt } = caseDetails

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-light text-gray-900">{title}</h1>
          <div className="flex items-center mt-1 text-sm text-gray-500 space-x-4">
            <span>Case # {numbercase}</span>
            <span className="flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              {new Date(createdAt).toLocaleDateString('en-US')}
            </span>
            <span className={`capitalize ${
              status === 'ACTIVE' ? 'text-green-600' : 
              status === 'CLOSED' ? 'text-gray-500' : 
              'text-amber-600'
            }`}>
              {status}
            </span>
          </div>
        </div>
        <div className="flex space-x-2">
          <PDFDownloadLink
            document={<ContractDocument caseDetails={caseDetails} />}
            fileName={`Contract_${caseDetails.numero}.pdf`}
          >
            {({ loading }) => (
              <Button variant="outline" className="border-gray-300" disabled={loading}>
                {loading ? 'Generating...' : 'Download Contract'}
              </Button>
            )}
          </PDFDownloadLink>
          <Button className="bg-gray-900 hover:bg-gray-800">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
  
        <Card className="border-gray-200 shadow-none">
          <CardHeader className="pb-3 border-b border-gray-200">
            <CardTitle className="text-lg font-normal text-gray-900">
              Case Details
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Legal Nature</h3>
              <p className="text-gray-900">{nature}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Description</h3>
              <p className="text-gray-900 whitespace-pre-line">
                {description || 'No description available'}
              </p>
            </div>
          </CardContent>
        </Card>

    
        <Card className="border-gray-200 shadow-none">
          <CardHeader className="pb-3 border-b border-gray-200">
            <CardTitle className="text-lg font-normal text-gray-900">
              Client Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Full Name</h3>
              <p className="text-gray-900">{client?.name}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">ID Number</h3>
              <p className="text-gray-900">{client?.cin || '-'}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Phone</h3>
              <p className="text-gray-900">{client?.phone || '-'}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Email</h3>
              <p className="text-gray-900">{client?.email || '-'}</p>
            </div>
            <div className="md:col-span-2">
              <h3 className="text-sm font-medium text-gray-500 mb-1">Address</h3>
              <p className="text-gray-900 whitespace-pre-line">
                {client?.address || 'No address provided'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

  
      <Card className="border-gray-200 shadow-none">
        <CardHeader className="pb-3 border-b border-gray-200">
          <CardTitle className="text-lg font-normal text-gray-900">
            Case Notes
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {notes?.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No notes available</p>
          ) : (
            <div className="space-y-6">
              {notes.map((note: any) => (
                <div key={note.id} className="border-l border-gray-300 pl-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-gray-900 font-medium">
                        {note.relatedPerson || 'Internal Note'}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(note.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <span className={`text-xs flex items-center ${
                      note.isVisibleToClient ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      {note.isVisibleToClient ? (
                        <Eye className="h-3 w-3 mr-1" />
                      ) : (
                        <EyeOff className="h-3 w-3 mr-1" />
                      )}
                      {note.isVisibleToClient ? 'Client visible' : 'Internal'}
                    </span>
                  </div>
                  <p className="mt-2 text-gray-900 whitespace-pre-line">
                    {note.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}