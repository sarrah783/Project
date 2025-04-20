"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signIn } from '@/lib/auth';
import Link from 'next/link';
import { useActionState, useState, useEffect } from 'react';
import { LockKeyhole, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SignIn() {
    const [state, action] = useActionState(signIn, undefined);
    const [showWelcome, setShowWelcome] = useState(true);
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowWelcome(false);
            // Show form after welcome message disappears
            setTimeout(() => setShowForm(true), 500);
        }, 2000);

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="flex min-h-svh w-full items-center justify-center bg-gradient-to-br  p-6 md:p-10">
            <div className="w-full max-w-md">
                <AnimatePresence>
                    {showWelcome && (
                        <motion.div
                            key="welcome"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.1 }}
                            transition={{ duration: 0.5 }}
                            className="flex flex-col items-center justify-center space-y-4 rounded-2xl bg-white/80 p-8 text-center shadow-lg backdrop-blur-sm"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2, type: 'spring' }}
                            >
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#D4A373] text-white">
                                    <LockKeyhole className="h-8 w-8" />
                                </div>
                            </motion.div>
                            <motion.h1 
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.4 }}
                                className="text-3xl font-bold text-gray-800"
                            >
                                Welcome
                            </motion.h1>
                            <motion.p
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="text-gray-600"
                            >
                                We're glad to see you again
                            </motion.p>
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {showForm && (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <Card className="mt-8 w-full border-none bg-white/90 shadow-xl backdrop-blur-sm">
                                <CardHeader>
                                    <CardTitle className="text-2xl">Login</CardTitle>
                                    <CardDescription>
                                        Enter your email below to login to your account
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <form action={action}>
                                        {state?.message && (
                                            <p className="text-sm text-red-500">{state.message}</p>
                                        )}
                                        <div className="space-y-4">
                                            <div>
                                                <Label htmlFor="email">Email</Label>
                                                <div className="relative mt-1">
                                                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        name="email"
                                                        placeholder="m@example.com"
                                                        required
                                                        className="pl-10"
                                                    />
                                                </div>
                                                {state?.error?.email && (
                                                    <p className="mt-1 text-sm text-red-500">{state.error.email}</p>
                                                )}
                                            </div>
                                            <div>
                                                <Label htmlFor="password">Password</Label>
                                                <div className="relative mt-1">
                                                    <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                                    <Input
                                                        id="password"
                                                        type="password"
                                                        name="password"
                                                        required
                                                        className="pl-10"
                                                    />
                                                </div>
                                                {state?.error?.password && (
                                                    <p className="mt-1 text-sm text-red-500">{state.error.password}</p>
                                                )}
                                            </div>
                                            <Link 
                                                href="/forget-password" 
                                                className="block text-right text-sm text-[#D4A373] hover:underline"
                                            >
                                                Forgot your password?
                                            </Link>
                                            <Button 
                                                type="submit" 
                                                className="mt-2 w-full bg-[#D4A373] hover:bg-[#C1915A]"
                                            >
                                                Log In
                                            </Button>
                                        </div>
                                    </form>

                                    <div className="mt-6 text-center text-sm">
                                        Don't have an account?{" "}
                                        <Link 
                                            href="/signup" 
                                            className="font-medium text-[#D4A373] underline underline-offset-4 hover:text-[#C1915A]"
                                        >
                                            Sign up
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}