'use client'


import { ModeToggle } from '@/components_pages/modetoggle'

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Menu } from 'lucide-react'
import SignInButton from '@/components/ui/navitems'



export default function Navbar() {
  return (
    <div className="p-6 border-b h-full shadow-sm backdrop-blur-sm flex justify-between items-center">
      {/* Sheet for Sidebar on mobile */}
      <Sheet>
        <SheetTrigger className="md:hidden pr-4 hover:opacity-75 transition" aria-label="Open Sidebar">
          <Menu />
        </SheetTrigger>

        {/* Sidebar Content */}
        <SheetContent className="p-0" side="left">
      
        </SheetContent>
      </Sheet>

      {/* Left side - Branding */}
      <div className="text-left">
        <p className="text-xl font-bold">Law</p>
      </div>



      {/* Right side - Profile Image and Mode Toggle */}
      <div className="flex items-center gap-4">
      <SignInButton/>
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="Open user menu">
              
             
                
              </DropdownMenuTrigger>

              <DropdownMenuContent>
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuItem>
               
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

          
            <ModeToggle />
      
    
      </div>
    </div>
  )
}
