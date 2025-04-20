// Layout.tsx
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import React from 'react'
import SidebarDemo from './sidebar_items'

type Props = {
  children: React.ReactNode
}

const Layout = ({ children }: Props) => {
  return (
    <div className="flex h-screen">
      <div>
        <SidebarDemo /> 
      </div>
      <div className="flex-1 pl-4 overflow-auto bg-white dark:bg-black ">{children} </div>
    </div>
  )
}

export default Layout
