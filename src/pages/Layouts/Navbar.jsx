import { Search, Bell, Mail, Headphones, Globe, Sun, ChevronDown, Menu } from 'lucide-react'

function Navbar({ onToggleSidebar }) {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-3 sm:px-6 fixed top-0 left-0 lg:left-64 right-0 z-40 transition-all duration-300 shadow-xs">
      
      {/* Left Section: Hamburger Button + Search Bar */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1">
        {/* HAMBURGER / MENU BUTTON (Mobile View Only) */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 text-gray-700 hover:bg-gray-100 rounded-lg shrink-0 cursor-pointer"
          aria-label="Open Sidebar"
        >
          <Menu size={22} />
        </button>

        {/* Search Bar */}
        <div className="flex items-center gap-2 bg-gray-100 px-3 py-1.5 sm:py-2 rounded-lg w-36 xs:w-48 sm:w-64 md:w-80 lg:w-96 focus-within:ring-2 focus-within:ring-blue-500/20 transition">
          <Search size={18} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none text-xs sm:text-sm w-full text-gray-700"
          />
        </div>
      </div>

      {/* Right Icons & User Info */}
      <div className="flex items-center gap-2 sm:gap-4 md:gap-5 shrink-0">
        <div className="relative cursor-pointer p-1.5 hover:bg-gray-100 rounded-lg transition">
          <Bell size={19} className="text-gray-600" />
          <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-medium">
            8
          </span>
        </div>

        <div className="relative cursor-pointer p-1.5 hover:bg-gray-100 rounded-lg transition">
          <Mail size={19} className="text-gray-600" />
          <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-medium">
            5
          </span>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Headphones size={19} className="text-gray-600 cursor-pointer hover:text-blue-600 transition" />
          <Globe size={19} className="text-gray-600 cursor-pointer hover:text-blue-600 transition" />
          <Sun size={19} className="text-gray-600 cursor-pointer hover:text-blue-600 transition" />
        </div>

        <div className="flex items-center gap-2 pl-2 sm:pl-4 border-l border-gray-200 cursor-pointer">
          <img
            src="https://i.pravatar.cc/40"
            alt="admin"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-gray-200"
          />
          <div className="text-sm hidden sm:block">
            <p className="font-semibold text-xs sm:text-sm leading-tight text-gray-800">Super Admin</p>
            <p className="text-green-500 text-[11px] flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Online
            </p>
          </div>
          <ChevronDown size={16} className="text-gray-400 hidden sm:block" />
        </div>
      </div>
    </header>
  )
}

export default Navbar