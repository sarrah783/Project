"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signIn } from '@/lib/auth';
import Link from 'next/link';
import { useActionState } from 'react';

export default function SignIn() {
    const [state, action] =  useActionState(signIn, undefined);
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
           <div>
      <Card className="w-full max-w-sm p-6">
        <CardHeader>
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={action} >
          {state?.message && (
                <p className="text-sm text-red-500">{state.message}</p>
              )}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
name="email"
                placeholder="m@example.com"
                required
              />
            </div>
            {state?.error?.email && (
                <p className="text-sm text-red-500">{state.error.email}</p>
              )}
            <div className="mt-4">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
name="password"
                required
              />
            </div>
            {state?.error?.password && (
                <p className="text-sm text-red-500">{state.error.password}</p>
              )}
            <Link href="" className='flex justify-between text-sm'>Forgot your password ?</Link>
            <Button type="submit" className="mt-4 w-full">
              Log In
            </Button>
          </form>

          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{" "}
            <a href="/signup" className="underline underline-offset-4">
              Sign up
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
      </div>
    </div>
  )
}

