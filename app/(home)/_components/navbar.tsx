import { ModeToggle } from '@/components_pages/modetoggle'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation_menu"
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getSession, Session } from '@/lib/session'

export default function Navbar() {
  const [session, setSession] = useState<Session | null>(null); 
  useEffect(() => {
    const fetchSession = async () => {
      const sessionData = await getSession();
      setSession(sessionData);
    };

    fetchSession();
  }, []); 

  const isLawyer = session?.lawyer; 

  return (
    <div className="p-6 h-full shadow-sm backdrop-blur-sm flex justify-between items-center">
    <div className="flex">
    <div className="flex items-center">
  <svg 
    className="h-10 w-10 mr-2 text-black dark:text-white" 
    viewBox="0 0 100 100"
    fill="none"
    stroke="currentColor"
  >
    
  </svg>
  <span className="text-2xl font-bold">JuriLink</span> 
</div>
    </div>

      <div className="flex justify-center">
        <NavigationMenu>
          <NavigationMenuList className="flex space-x-30">
            <NavigationMenuItem>
              <NavigationMenuTrigger className="font-bold text-lg hover:underline focus:outline-none tracking-wide">
                Docs
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid gap-3 p-4">
                  <NavigationMenuLink href="/docs" className="font-bold text-lg hover:underline tracking-wide">
                    Documentation
                  </NavigationMenuLink>
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <Link href="/" className="font-bold text-lg hover:underline focus:outline-none tracking-wide">
              Services
            </Link>
            <Link href="/" className="font-bold text-lg hover:underline focus:outline-none tracking-wide">
              About Us
            </Link>
            <Link href="/dashboard" className="font-bold text-lg hover:underline focus:outline-none tracking-wide">
              Dashboard
            </Link>
            {session && (
              <Link href="/dashboard/lists" className="font-bold text-lg hover:underline focus:outline-none tracking-wide">
                Our Lawyers
              </Link>
            )}
           
          </NavigationMenuList>
        </NavigationMenu>
      </div>

      <div className="flex items-center gap-4">
      {session && (
  <a 
    href={"/api/auth/signout"} 
    className="font-serif inline-flex items-center space-x-2 py-2 px-6 rounded-xl text-lg tracking-wide text-[#ff0101] hover:bg-white transition-all duration-200 group"

  >
    <span>Log Out</span>
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="20" 
      height="20" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      className="transform group-hover:translate-x-1 transition-transform duration-200"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
      <polyline points="16 17 21 12 16 7"></polyline>
      <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
  </a>
)}
 

        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Open user menu">
          </DropdownMenuTrigger>
          <DropdownMenuContent className="font-bold">
            <DropdownMenuLabel className="text-lg tracking-wide">My Account</DropdownMenuLabel>
            <DropdownMenuItem className="text-lg tracking-wide">
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <ModeToggle />
      </div>
    </div>
  )
}