import React from 'react'
import Tab from './Tab'
import DashboardHeader from './DashboardHeader'
import { useSidebar } from '../hooks/useSidebar'

interface PlanCourseLayoutProps {
  title?: string
  children: React.ReactNode
}

const PlanCourseLayout: React.FC<PlanCourseLayoutProps> = ({ title, children }) => {
  const { isCollapsed } = useSidebar()

  return (
    <div className="flex min-h-screen bg-[#F7FAF7] text-[#1A1F1A]">
      <Tab />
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

export default PlanCourseLayout
