import React from 'react'
import Sidebar from './Sidebar'
import DashboardHeader from './DashboardHeader'
import { useSidebar } from '../hooks/useSidebar'

interface DashboardLayoutProps {
  title?: string
  children: React.ReactNode
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ title, children }) => {
  const { isCollapsed } = useSidebar()

  return (
    <div className="flex min-h-screen bg-[#F7FAF7] text-[#1A1F1A]">
      <Sidebar />
      <div
        className={`flex-1 flex flex-col min-w-0 min-h-screen transition-all duration-300 ${
          isCollapsed ? 'md:ml-16' : 'md:ml-64'
        }`}
      >
        <DashboardHeader title={title} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}

export default DashboardLayout
