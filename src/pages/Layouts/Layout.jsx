import { useState, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

function Layout({ role = 'admin' }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const location = useLocation()

  // Route change par mobile sidebar automatic close hoga
  useEffect(() => {
    setIsSidebarOpen(false)
  }, [location.pathname])

  return (
    <div className="min-h-screen flex flex-col">
      {/* Fixed Navigation Bar */}
      <Navbar 
        role={role}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)} 
      />

      {/* Drawer Sidebar */}
      <Sidebar 
        role={role}
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      {/* Main Content Area (pt-20 for top navbar offset safety) */}
      <main className="lg:ml-64 pt-20 sm:pt-22 p-4 sm:p-6 transition-all duration-300 min-h-screen flex-1">
        <div className="max-w-7xl mx-auto w-full">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default Layout