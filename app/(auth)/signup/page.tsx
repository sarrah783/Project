'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signUp } from '@/lib/auth';
import { useActionState } from 'react';

const SignupPage = () => {
  const [state, action] =  useActionState(signUp, undefined);

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Card className="w-full max-w-sm p-6">
          <CardHeader>
            <CardTitle className="text-2xl">Sign Up</CardTitle>
            <CardDescription>
              Enter your information to create your account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={action}>
              {state?.message && (
                <p className="text-sm text-red-500">{state.message}</p>
              )}

              {/* First Name */}
              <div>
                <Label htmlFor="firstname">First Name</Label>
                <Input id="firstname" name="firstname"  />
              </div>
              {state?.error?.firstname && (
                <p className="text-sm text-red-500">{state.error.firstname}</p>
              )}

              {/* Last Name */}
              <div>
                <Label htmlFor="lastname">Last Name</Label>
                <Input id="lastname" name="lastname"  />
              </div>
              {state?.error?.lastname && (
                <p className="text-sm text-red-500">{state.error.lastname}</p>
              )}

              {/* Email */}
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="m@example.com"  />
              </div>
              {state?.error?.email && (
                <p className="text-sm text-red-500">{state.error.email}</p>
              )}

              {/* Phone */}
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" name="phone" type="tel"  />
              </div>
              {state?.error?.phone && (
                <p className="text-sm text-red-500">{state.error.phone}</p>
              )}

              {/* Password */}
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password"  />
              </div>
              {state?.error?.password && (
                <div className="text-sm text-red-500">
                  <p>Password must:</p>
                  <ul>
                    {state.error.password.map((error) => (
                      <li key={error}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}

              <Button type="submit" className="mt-4 w-full">
                Sign Up
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SignupPage;
