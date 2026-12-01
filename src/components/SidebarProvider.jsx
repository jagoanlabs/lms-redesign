import React, { useState } from 'react'
import { SidebarContext } from '../context/SidebarContext'

const SidebarProvider = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false)

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed)
  }

  return (
    <SidebarContext.Provider value={{ isCollapsed, toggleCollapse }}>
      {children}
    </SidebarContext.Provider>
  )
}

export default SidebarProvider
