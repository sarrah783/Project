import { ArrowLeft,Bookmark, Calendar, Gavel, LayoutDashboard, PlayCircle, Scale, Settings, Shield, ShieldCheck, User, UserCog, Users } from 'lucide-react';
 export const dashboardRoutes = [
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
    },

    {
      label: 'Lawyers',
      href: '/dashboard/lists',
      icon: Gavel,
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
  export const adminRoutes = [
    {
      label: 'Lawyers Access',
      href: '/dashboard/admin/access',
      icon: ShieldCheck,
    },
    {
      label: 'Accounts', 
      icon: UserCog,
      subLinks: [
        {
          label: 'Admins',
          href: '/dashboard/admin/accounts/admins', 
          icon: Shield,
        }, 
        {
          label: 'Clients',
          href: '/dashboard/admin/accounts/clients', 
          icon: Users, 
        },
      ],
    },
    {
      label: 'Categories',
      href: '/dashboard/admin/categories',
      icon: Scale,
    },
    {
      label: 'Intervenants',
      href: '/dashboard/admin/intervenants',
      icon: User,
    },
    {
      label: 'LegalMatters',
      href: '/dashboard/admin/legalmatters',
      icon: User,
    },
    {
      label: 'Court',
      href: '/dashboard/admin/court',
      icon: User,
      subLinks: [
        {
          label: 'Courtsroom',
          href: '/dashboard/admin/court/room', 
          icon: User,
        }, 
      ],
    },
  ];
  export const lawyerRoutes = [
    {
      label: 'Availability',
      href: '/dashboard/lawyers/available',
      icon: Calendar,
    },
    {
      label: 'Profile',
      href: '/dashboard/lawyers/add-profile',
      icon: User,
    },
    {
      label: 'Request',
      href: '/dashboard/lawyers/requests',
      icon: User,
    },
    {
      label: 'Clients',
      href: '/dashboard/lawyers/clients',
      icon: Bookmark,
    },
    {
      label: 'Assisstant',
      href: '/dashboard/lawyers/assisstant',
      icon: Bookmark,
    },
    {
      label: 'Folders',
      href: '/dashboard/lawyers/folders',
      icon: Bookmark,
    },
  ];
  export const clientsRoutes = [
    {
      label: 'My Booking',
      href: '/dashboard/mybooking',
      icon: Bookmark,
    },
  ];