'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Sidebar, SidebarBody, SidebarLink } from './sidebar';
import { usePathname } from 'next/navigation';
import { getSession } from '@/lib/session';
import { adminRoutes, clientsRoutes, dashboardRoutes, lawyerRoutes } from './_sidebarroutes';

const SidebarDemo = () => {
  const [open, setOpen] = useState(false);
  const pathname = usePathname(); 
  const [session, setSession] = useState<any>(null);
  const [openSubLinks, setOpenSubLinks] = useState<string | null>(null);

  useEffect(() => {
    const fetchSession = async () => {
      const sessionData = await getSession();
      setSession(sessionData);
    };
    fetchSession();
  }, []);

  const isAdmin = session?.user.role === 'ADMIN';
  const isLawyer = session?.user.role === 'LAWYER';
  const isClient = session?.user.role === 'CLIENT' 

  const toggleSubLinks = (label: string) => {
    setOpenSubLinks(openSubLinks === label ? null : label);
  };
  
  return (
    <div className="rounded-md h-screen flex flex-col md:flex-row bg-gray-100 dark:bg-neutral-800 w-full flex-1 max-w-full mx-auto overflow-hidden">
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            <Logo />

            <div className="mt-8 flex flex-col gap-2">
              {dashboardRoutes.map((link, idx) => (
                <SidebarLink
                  key={idx}
                  link={{
                    ...link,
                    icon: <link.icon className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
                  }}
                />
              ))}

              {isAdmin && adminRoutes.map((link, idx) => (
                <div key={idx}>
                  <div onClick={() => toggleSubLinks(link.label)} className="cursor-pointer">
                    <SidebarLink
                      link={{
                        ...link,
                        href: link.href ?? '#',
                        icon: <link.icon className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
                      }}
                    />
                  </div>
                  {link.subLinks && openSubLinks === link.label && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="ml-6 flex flex-col"
                    >
                      {link.subLinks.map((subLink, subIdx) => (
                        <SidebarLink
                          key={subIdx}
                          link={{
                            ...subLink,
                            icon: <div className="w-5 h-5 flex-shrink-0" />,
                          }}
                        />
                      ))}
                    </motion.div>
                  )}
                </div>
              ))}

              {isLawyer && lawyerRoutes.map((link, idx) => (
                <SidebarLink
                  key={idx}
                  link={{
                    ...link,
                    icon: <link.icon className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
                  }}
                />
              ))}

              {isClient && clientsRoutes.map((link, idx) => (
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

          {session && (
            <div>
              <SidebarLink
                link={{
                  label: session.firstname || 'Profile',
                  href: '/profile',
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
          )}
        </SidebarBody>
      </Sidebar>
    </div>
  );
};

const Logo = () => (
  <Link href="/" className="font-normal flex space-x-2 items-center text-sm text-black py-1 relative z-20">
    <div className="h-5 w-6 rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-medium text-black dark:text-white whitespace-pre">
      <svg 
        className="h-10 w-10 mr-2 text-black dark:text-white" 
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
      >
      </svg>
      <span className="text-2xl font-bold">JuriLink</span>
    </motion.span>
  </Link>
);

export default SidebarDemo;