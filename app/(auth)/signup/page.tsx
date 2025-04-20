'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signUp } from '@/lib/auth';
import { useActionState } from 'react';
import { User, Mail, Phone, LockKeyhole, Calendar, Home, IdCard } from 'lucide-react';
import { motion } from 'framer-motion';

const SignupPage = () => {
  const [state, action] = useActionState(signUp, undefined);
  const today = new Date();
  const minDate = new Date();
  minDate.setFullYear(today.getFullYear() - 100);
  const maxDate = new Date();
  maxDate.setFullYear(today.getFullYear() - 18);
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-gradient-to-br p-6 md:p-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="relative overflow-hidden border-none bg-white/90 shadow-xl backdrop-blur-sm">
          {/* Decorative elements */}
          <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#D4A373]/20"></div>
          <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-[#D4A373]/10"></div>
          
          <div className="relative">
            <CardHeader className="pb-6">
              <div className="mb-6 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D4A373] text-white shadow-md">
                  <User className="h-8 w-8" />
                </div>
              </div>
              <CardTitle className="text-center text-3xl font-bold text-gray-800">Create Account</CardTitle>
              <CardDescription className="text-center text-gray-600">
                Join us to get started
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <form action={action} className="space-y-4">
                {state?.message && (
                  <div className="rounded-lg bg-red-50 p-3 text-sm text-red-500">
                    {state.message}
                  </div>
                )}

                {/* First Name */}
                <div className="space-y-2">
                  <Label htmlFor="firstname" className="text-gray-700">First Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="firstname"
                      name="firstname"
                      className="pl-10"
                    />
                  </div>
                  {state?.error?.firstname && (
                    <p className="text-sm text-red-500">{state.error.firstname}</p>
                  )}
                </div>

                {/* Last Name */}
                <div className="space-y-2">
                  <Label htmlFor="lastname" className="text-gray-700">Last Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="lastname"
                      name="lastname"
                      className="pl-10"
                    />
                  </div>
                  {state?.error?.lastname && (
                    <p className="text-sm text-red-500">{state.error.lastname}</p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-gray-700">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="your@email.com"
                      className="pl-10"
                    />
                  </div>
                  {state?.error?.email && (
                    <p className="text-sm text-red-500">{state.error.email}</p>
                  )}
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-gray-700">Phone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      className="pl-10"
                    />
                  </div>
                  {state?.error?.phone && (
                    <p className="text-sm text-red-500">{state.error.phone}</p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-gray-700">Password</Label>
                  <div className="relative">
                    <LockKeyhole className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      className="pl-10"
                    />
                  </div>
                  {state?.error?.password && (
                    <div className="rounded-lg bg-red-50 p-3 text-sm text-red-500">
                      <p className="font-medium">Password requirements:</p>
                      <ul className="list-disc pl-5">
                        {state.error.password.map((error, index) => (
                          <li key={index}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* CIN */}
                <div className="space-y-2">
                  <Label htmlFor="cin" className="text-gray-700">CIN (National ID)</Label>
                  <div className="relative">
                    <IdCard className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="cin"
                      name="cin"
                      type="text"
                      className="pl-10"
                      placeholder="AB123456"
                    />
                  </div>
                  {state?.error?.cin && (
                    <p className="text-sm text-red-500">{state.error.cin}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth" className="text-gray-700">Date of Birth*</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="dateOfBirth"
                      name="dateOfBirth"
                      type="date"
                      required
                      className="pl-10"
                      min={minDate.toISOString().split('T')[0]}
                      max={maxDate.toISOString().split('T')[0]}
                    />
                  </div>
                  {state?.error?.dateOfBirth && (
                    <p className="text-sm text-red-500">{state.error.dateOfBirth}</p>
                  )}
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <Label htmlFor="address" className="text-gray-700">Address</Label>
                  <div className="relative">
                    <Home className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="address"
                      name="address"
                      type="text"
                      className="pl-10"
                      placeholder="123 Main St, City"
                    />
                  </div>
                  {state?.error?.address && (
                    <p className="text-sm text-red-500">{state.error.address}</p>
                  )}
                </div>

                {/* Profession */}
                <div className="space-y-2">
                  <Label htmlFor="profession" className="text-gray-700">Profession</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="profession"
                      name="profession"
                      type="text"
                      className="pl-10"
                      placeholder="Your occupation"
                    />
                  </div>
                  {state?.error?.profession && (
                    <p className="text-sm text-red-500">{state.error.profession}</p>
                  )}
                </div>

                <Button 
                  type="submit" 
                  className="mt-6 w-full bg-[#D4A373] hover:bg-[#C1915A] py-6 text-lg font-medium text-white shadow-md transition-all hover:shadow-lg"
                >
                  Create Account
                </Button>
              </form>
            </CardContent>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default SignupPage;