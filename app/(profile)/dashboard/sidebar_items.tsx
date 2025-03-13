'use client';
import React, { useState } from 'react';
import { ArrowLeft, LayoutDashboard, Settings, User } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Sidebar, SidebarBody, SidebarLink } from './sidebar';
import { usePathname } from 'next/navigation';
import Accountpage from './user/page';

const dashboardRoutes = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Profile',
    href: '/dashboard/user',
    icon: User,
  },
  {
    label: 'Settings',
    href: '/dashboard/settings',
    icon: Settings,
  },
  {
    label: 'Logout',
    href: '#',
    icon: ArrowLeft,
  },
];

const SidebarDemo = () => {
  const [open, setOpen] = useState(false);
  const pathname = usePathname(); // Utilisation de usePathname pour obtenir le pathname actuel

  // Déterminer les routes à afficher en fonction de l'URL actuelle
  const isDashboardPage = pathname?.includes('/dashboard');

  const routes = isDashboardPage ? dashboardRoutes : [];

  return (
    <div className="rounded-md h-screen flex flex-col md:flex-row bg-gray-100 dark:bg-neutral-800 w-full flex-1 max-w-full mx-auto overflow-hidden">
      
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-2">
              {/* Affichage des liens en fonction des routes sélectionnées */}
              {routes.map((link, idx) => (
                <SidebarLink
                  key={idx}
                  link={{
                    ...link,
                    icon: <link.icon className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
                  }}
                />
              ))}
            </div>
          </div>
          <div>
            <SidebarLink
              link={{
                label: 'Manu Arora',
                href: '#',
                icon: (
                  <Image
                    src="/login.jpg"
                    className="h-7 w-7 flex-shrink-0 rounded-full"
                    width={50}
                    height={50}
                    alt="Avatar"
                  />
                ),
              }}
            />
          </div>
        </SidebarBody>
      </Sidebar>     
   
    </div>
     
  );
};

// Fonction pour afficher le contenu en fonction du pathname
const getContent = (pathname: string) => {
  switch (pathname) {
    case '/dashboard':
      return <div>Welcome to the Dashboard</div>;
    case '/dashboard/user':
      return <Accountpage />;
    case '/dashboard/settings':
      return <div>Settings Page</div>;
    default:
      return <div>Select an option from the sidebar</div>;
  }
};

const Logo = () => (
  <Link href="/" className="font-normal flex space-x-2 items-center text-sm text-black py-1 relative z-20">
    <div className="h-5 w-6 bg-black dark:bg-white rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-medium text-black dark:text-white whitespace-pre">
      Law
    </motion.span>
  </Link>
);

const LogoIcon = () => (
  <Link href="#" className="font-normal flex space-x-2 items-center text-sm text-black py-1 relative z-20">
    <div className="h-5 w-6 bg-black dark:bg-white rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
  </Link>
);

export default SidebarDemo;
