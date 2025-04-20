import { getSession } from '@/lib/session';
import React from 'react';
import { Search, Bell, User } from 'lucide-react';
import { ModeToggle } from '@/components_pages/modetoggle';

import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";

async function Dashpage() {
  const session = await getSession();
  console.log({ session });

  return (
    <div className="flex flex-col md:flex-row h-screen">
  

      <div className="flex-1 pt-2">
    
        <div className="flex items-center justify-between bg-[#f4f0e5] dark:bg-neutral-900 p-2 border-b rounded-lg mx-4 md:mx-12">
      
          <div className="flex items-center space-x-2 bg-white dark:bg-neutral-700 p-1 rounded-full border border-gray-300 dark:border-neutral-600 w-1/3">
            <Search className="text-gray-500 dark:text-gray-300 ml-2" size={18} />
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent text-black dark:text-white outline-none flex-1 p-2 rounded-full text-sm"
            />
          </div>

   
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="rounded-full">
              <Bell className="text-gray-500 dark:text-gray-300" size={18} />
            </Button>
            
            <Button variant="ghost" size="icon" className="rounded-full">
              <User className="text-gray-500 dark:text-gray-300" size={18} />
            </Button>
            
            <ModeToggle />
          </div>
        </div>

   
        <div className="p-8">
          <h1 className="text-center text-black dark:text-white"></h1>
        
        </div>
      </div>

      <div className="hidden lg:block w-80 p-10 border-l dark:border-neutral-700">
        <Calendar
          mode="single"
          className="rounded-md border dark:border-neutral-700"
        />
      </div>
    </div>
  );
}

export default Dashpage;