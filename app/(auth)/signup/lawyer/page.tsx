'use client'
import { useActionState, startTransition, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { signupLawyer } from '@/lib/auth'
import { Category } from '@/app/(profile)/dashboard/admin/categories/page'
import { getcategories } from '@/lib/admin'
import { useEffect, useState } from 'react'
import { User, Mail, Phone, LockKeyhole, FileText, Globe, Briefcase, Award } from 'lucide-react'
import { motion } from 'framer-motion'

const SignupPage = () => {
  const [state, action] = useActionState(signupLawyer, undefined)
  const [categories, setCategories] = useState<Category[]>([])
  const [files, setFiles] = useState<File[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleAddFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setFiles(prevFiles => [...prevFiles, ...newFiles]);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeFile = (index: number) => {
    setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categories = await getcategories()
        setCategories(categories)
      } catch (error) {
        console.error("Failed to fetch categories:", error)
      }
    }
    fetchCategories()
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget as HTMLFormElement)
    
    files.forEach(file => {
      formData.append('documents', file)
    })

    startTransition(() => {
      action(formData)
    })
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-gradient-to-br  p-6 md:p-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        <Card className="relative overflow-hidden border-none bg-white/90 shadow-xl backdrop-blur-sm">
          {/* Decorative elements */}
          <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#D4A373]/20"></div>
          <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-[#D4A373]/10"></div>
          
          <div className="relative">
            <CardHeader className="pb-6">
              <div className="mb-6 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D4A373] text-white shadow-md">
                  <Briefcase className="h-8 w-8" />
                </div>
              </div>
              <CardTitle className="text-center text-3xl font-bold text-gray-800">Lawyer Registration</CardTitle>
              <CardDescription className="text-center text-gray-600">
                Complete your professional profile to join our network
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6" encType="multipart/form-data">
                {state?.message && (
                  <div className="rounded-lg bg-red-50 p-3 text-sm text-red-500">
                    {state.message}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                      <User className="h-5 w-5 text-[#D4A373]" />
                      Personal Information
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="firstname">First Name*</Label>
                        <Input id="firstname" name="firstname" required className="mt-1" />
                      </div>
                      
                      <div>
                        <Label htmlFor="lastname">Last Name*</Label>
                        <Input id="lastname" name="lastname" required className="mt-1" />
                      </div>
                      
                      <div>
                        <Label htmlFor="email">Email*</Label>
                        <div className="relative mt-1">
                          <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                          <Input id="email" name="email" type="email" required className="pl-10" />
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="phone">Phone*</Label>
                        <div className="relative mt-1">
                          <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                          <Input id="phone" name="phone" type="tel" required className="pl-10" />
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="password">Password*</Label>
                        <div className="relative mt-1">
                          <LockKeyhole className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                          <Input id="password" name="password" type="password" required className="pl-10" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                      <Award className="h-5 w-5 text-[#D4A373]" />
                      Professional Details
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="licenseNumber">License Number*</Label>
                        <Input id="licenseNumber" name="licenseNumber" required className="mt-1" />
                      </div>
                      
                  
                      
                      <div>
                        <Label htmlFor="category">Specialization*</Label>
                        <select
                          id="category"
                          name="category"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A373] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 mt-1"
                          required
                        >
                          <option value="">Select a specialization</option>
                          {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <Label htmlFor="description">Professional Description*</Label>
                        <textarea
                          id="description"
                          name="description"
                          className="flex h-32 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A373] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 mt-1"
                          required
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="website">Website (Optional)</Label>
                        <div className="relative mt-1">
                          <Globe className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                          <Input id="website" name="website" type="url" className="pl-10" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
      <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
        <FileText className="h-5 w-5 text-[#D4A373]" />
        License Documents
      </h3>
      
      <div>
        <Label>Upload Documents*</Label>
        <div className="mt-2 flex flex-col items-start gap-4 rounded-lg border border-dashed border-gray-300 p-4">
          <div className="flex w-full items-center gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1"
            >
              <FileText className="mr-2 h-4 w-4" />
              Add File
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleAddFiles}
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              multiple
            />
          </div>
          
          {files.length > 0 && (
            <div className="w-full">
              <p className="text-sm font-medium text-gray-700">Selected files:</p>
              <ul className="mt-1 space-y-1 text-sm text-gray-600">
                {files.map((file, index) => (
                  <li key={index} className="flex items-center justify-between gap-2 rounded bg-gray-50 p-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#D4A373]" />
                      <span className="truncate max-w-xs">{file.name}</span>
                      <span className="text-xs text-gray-500">
                        ({(file.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <p className="mt-2 text-xs text-gray-500">
          Upload your license documents (PDF, JPG, PNG). Max file size: 5MB each.
        </p>
      </div>
    </div>

                <Button 
                  type="submit" 
                  className="w-full bg-[#D4A373] hover:bg-[#C1915A] py-6 text-lg font-medium text-white shadow-md transition-all hover:shadow-lg"
                >
                  Complete Registration
                </Button>
              </form>
            </CardContent>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

export default SignupPage