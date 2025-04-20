'use client';
import React, { useState, useEffect } from 'react';
import { Heart, X, Clock, Award, Star, Briefcase, User, MessageSquare, Calendar, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import { getAllProfiles } from '@/lib/lawyer';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from 'sonner';
import { Button } from "@/components/ui/button";
import { useRouter } from 'next/navigation';
import { getSession } from '@/lib/session';
import { Skeleton } from "@/components/ui/skeleton";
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
import { sendClientRequest } from '@/lib/client';

interface Lawyer {
  id: string;
  name: string;
  description?: string;
  experience?: number;
  imageUrl?: string;
  specialization?: string;
  firstname?: string;
  lastname?: string;
  category?: {
    id: string;
    name: string;
  };
}

const LawyersDashboard = () => {
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [selectedLawyer, setSelectedLawyer] = useState<Lawyer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [issueDescription, setIssueDescription] = useState('');
  const router = useRouter();

  useEffect(() => {
    const fetchLawyers = async () => {
      try {
        const data = await getAllProfiles();
        const formattedLawyers = data.map((lawyer: any) => ({
          id: lawyer.id,
          name: `${lawyer.firstname} ${lawyer.lastname}`,
          description: lawyer.description,
          experience: lawyer.experience,
          imageUrl: lawyer.image,
          specialization: lawyer.category?.name || lawyer.specialization,
          category: lawyer.category
        }));
        setLawyers(formattedLawyers);
      } catch (err) {
        setError("Failed to fetch profiles");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchLawyers();
  }, []);

  const handleSelectLawyer = (lawyer: Lawyer) => {
    setSelectedLawyer(lawyer);
    setShowSidebar(true);
  };

  const handleCloseSidebar = () => {
    setShowSidebar(false);
  };

  const handleSendRequest = async () => {
    if (!issueDescription.trim() || !selectedLawyer) return;
  
    setIsRequesting(true);
    try {
      const session = await getSession();
      if (!session?.user?.id) {
        throw new Error("User not authenticated");
      }
  
      await sendClientRequest({
        lawyerId: selectedLawyer.id,
        clientId: session.user.id,
        message: issueDescription,
      });
  
      setIssueDescription('');
      setShowConfirmation(false);
     
    } catch (error) {
      console.error("Error sending request:", error);
 
    } finally {
      setIsRequesting(false);
    }
  };

  if (error) return <p className="text-center text-red-500 p-6">{error}</p>;

  return (
    <div className="p-4 md:p-6 min-h-screen bg-gradient-to-br dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Find Your Perfect Lawyer</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Browse our network of qualified legal professionals</p>
          </div>
          <div className="hidden md:block">
            <Button variant="outline" className="gap-2">
              <Calendar className="h-4 w-4" />
              View Calendar
            </Button>
            
          </div>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main Content */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="overflow-hidden">
                    <CardContent className="p-0">
                      <Skeleton className="h-48 w-full rounded-t-lg" />
                      <div className="p-4 space-y-3">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                        <div className="flex justify-between pt-2">
                          <Skeleton className="h-4 w-16" />
                          <Skeleton className="h-9 w-24 rounded-lg" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {lawyers.map((lawyer) => (
                  <Card
                    key={`lawyer-${lawyer.id}`}
                    className={`transition-all hover:shadow-lg hover:border-primary/50 overflow-hidden ${
                      selectedLawyer?.id === lawyer.id ? 'ring-2 ring-primary' : ''
                    }`}
                  >
                    <CardContent className="p-0">
                      <div className="relative">
                        {lawyer.imageUrl ? (
                          <Image
                            src={lawyer.imageUrl.startsWith('http') ? lawyer.imageUrl : `http://localhost:4000${lawyer.imageUrl}`}
                            alt={lawyer.name}
                            width={400}
                            height={300}
                            className="w-full h-48 object-cover"
                            priority={false}
                          />
                        ) : (
                          <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                            <User className="h-16 w-16 text-gray-400" />
                          </div>
                        )}
                      </div>
                     
                      <div className="p-5 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 
                              className="text-xl font-semibold text-gray-900 dark:text-white hover:text-primary cursor-pointer"
                              onClick={() => handleSelectLawyer(lawyer)}
                            >
                            
                              {lawyer.name}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {lawyer.category?.name || 'General Practice'}  
                            </p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-primary hover:bg-primary/10"
                            onClick={() => handleSelectLawyer(lawyer)}
                          >
                            <MessageSquare className="h-5 w-5" />
                          </Button>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 text-sm text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full">
                            <Briefcase className="h-4 w-4" />
                            <span>{lawyer.experience ? `${lawyer.id} years` : '5+ years'}</span>
                          </div>
                        </div>
                       
                        <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">
                          {lawyer.description || "Experienced lawyer specializing in various legal matters."}
                         
                        </p>
                        
                        <div className="flex justify-between items-center pt-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleSelectLawyer(lawyer)}
                            className="group"
                          >
                            View Profile
                            <ChevronRight className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
          
     
          {showSidebar && selectedLawyer && (
            <div className="lg:w-96 w-full lg:sticky lg:top-6 h-fit lg:h-[calc(100vh-3rem)] lg:overflow-y-auto">
              <Card className="h-full flex flex-col border-0 shadow-xl">
                <CardHeader className="relative shrink-0 p-0">
                  <div className="relative">
                    {selectedLawyer.imageUrl ? (
                      <Image
                        src={selectedLawyer.imageUrl.startsWith('http') ? selectedLawyer.imageUrl : `http://localhost:4000${selectedLawyer.imageUrl}`}
                        alt={selectedLawyer.name}
                        width={600}
                        height={400}
                        className="w-full h-48 object-cover rounded-t-lg"
                        priority={false}
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-200 flex items-center justify-center rounded-t-lg">
                        <User className="h-16 w-16 text-gray-400" />
                      </div>
                    )}
                    <Button
                      onClick={handleCloseSidebar}
                      variant="ghost"
                      size="icon"
                      className="absolute top-4 right-4 bg-white/90 hover:bg-white backdrop-blur-sm"
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                  
                  <div className="p-6 pb-0 text-center">
                    <CardTitle className="text-2xl">{selectedLawyer.name}</CardTitle>
                    <p className="text-primary font-medium">{selectedLawyer.specialization || 'General Practice'}</p>
            
                    <div className="flex justify-center gap-4 mt-4">
                      <div className="flex items-center gap-1 text-sm text-gray-500 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                            <Briefcase className="h-4 w-4" />
                            <span>{selectedLawyer.experience ? `${selectedLawyer.experience} years` : '5+ years'}</span>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="flex-1 flex flex-col overflow-hidden px-6 pt-4">
                      <Tabs defaultValue="about" className="w-full flex-1 flex flex-col">
                        <TabsList className="w-full grid grid-cols-3 shrink-0 bg-gray-100 dark:bg-gray-800">
                          <TabsTrigger value="about">About</TabsTrigger>
                          <TabsTrigger value="experience">Experience</TabsTrigger>
                          <TabsTrigger value="review">Reviews</TabsTrigger>
                        </TabsList>
                        
                        <div className="flex-1 overflow-y-auto py-4">
                          <TabsContent value="about" className="h-full space-y-4">
                            <h3 className="font-semibold text-lg">Biography</h3>
                            <p className="text-gray-700 dark:text-gray-300">
                              {selectedLawyer.description || "No description available. This lawyer hasn't provided additional information about their practice."}
                            </p>
                            <div className="space-y-3">
                              <div className="flex items-center gap-3">
                                <div className="bg-primary/10 p-2 rounded-full">
                                  <Award className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                  <h4 className="font-medium">Specializations</h4>
                                  <p className="text-sm text-gray-500">{selectedLawyer.specialization || 'General Practice'}</p>
                                </div>
                              </div>
                            </div>
                          </TabsContent>
                          
                          <TabsContent value="experience" className="h-full space-y-4">
                            <h3 className="font-semibold text-lg">Professional Background</h3>
                            <div className="space-y-6">
                              <div>
                                <h4 className="font-medium flex items-center gap-2">
                                  <Briefcase className="h-5 w-5 text-primary" />
                                  Experience
                                </h4>
                                <p className="text-gray-700 dark:text-gray-300 mt-2 pl-7">
                                  {selectedLawyer.experience ? `${selectedLawyer.experience} years of experience` : "No experience information provided."}
                                  
                                </p>
                              </div>
                            </div>
                          </TabsContent>
                          
                          <TabsContent value="review" className="h-full space-y-4">
                            <h3 className="font-semibold text-lg">Client Reviews</h3>
                            <div className="space-y-4">
                              <div className="flex items-center gap-3">
                                <div className="bg-primary/10 p-3 rounded-full">
                                  <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`h-5 w-5 ${i < 4 ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                                      />
                                    ))}
                                    <span className="font-medium">4.5</span>
                                  </div>
                                  <p className="text-sm text-gray-500">Based on client feedback</p>
                                </div>
                              </div>
                              <div className="text-center py-6 space-y-2">
                                <MessageSquare className="h-8 w-8 mx-auto text-gray-400" />
                                <p className="text-gray-500">No reviews yet. Be the first to review this lawyer.</p>
                                <Button variant="outline" size="sm" className="mt-3">
                                  Write a Review
                                </Button>
                              </div>
                            </div>
                          </TabsContent>
                        </div>
                      </Tabs>
                    </CardContent>

                    <CardFooter className="border-t p-6">
                      <Button
                        className="w-full h-12"
                        size="lg"
                        onClick={() => setShowConfirmation(true)}
                      >
                        Request Consultation
                      </Button>
                    </CardFooter>
                  </Card>
                </div>
              )}
            </div>
          </div>

          <AlertDialog open={showConfirmation} onOpenChange={setShowConfirmation}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Describe your legal issue</AlertDialogTitle>
                <AlertDialogDescription>
                  Please provide details about your legal matter to help {selectedLawyer?.name} understand how they can assist you.
                </AlertDialogDescription>
              </AlertDialogHeader>
              
              <div className="mt-4 space-y-2">
                <label htmlFor="issue-description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Issue Description
                </label>
                <textarea
                  id="issue-description"
                  rows={4}
                  className="w-full px-3 py-2 border rounded-md text-sm dark:bg-gray-800 dark:text-white"
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  placeholder="Describe your legal issue in detail..."
                />
              </div>

              <AlertDialogFooter className="mt-4">
                <AlertDialogCancel disabled={isRequesting}>Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={handleSendRequest}
                  disabled={!issueDescription.trim() || isRequesting}
                >
                  {isRequesting ? "Sending..." : "Send Request"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          
          <Toaster position="top-right" richColors />
        </div>
      );
    };

    export default LawyersDashboard;