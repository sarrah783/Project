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
    <div className="flex h-full">
      <div className=" ">
        <SidebarDemo /> 
      </div>
      <div className="flex-1 p-6 bg-gray-100">{children} </div>
    </div>
  )
}

export default Layout
