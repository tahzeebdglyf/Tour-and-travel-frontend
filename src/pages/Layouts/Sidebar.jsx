import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Plane, Building2, Bus, Train, Package, Globe, FileText,
  DollarSign, ShieldCheck, MapPin, Car, Ship, Landmark, Building, Users,
  Wallet, TrendingUp, MessageSquare, ClipboardList, BarChart3, Megaphone,
  Cog, Lock, Headphones, Settings, ChevronDown, X, User
} from 'lucide-react'
const adminMenu = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/Admin' },
  {
    icon: Plane, label: 'Flights', path: '',
    sub: [
      { label: 'All Flights', path: '/flights/all' },
      { label: 'Add New Route', path: '/flights/add-route' },
      { label: 'Airlines', path: '/flights/airlines' },
      { label: 'Flight Schedules', path: '/flights/schedules' },
      { label: 'Fare Rules', path: '/flights/fare-rules' },
      { label: 'Blackout Dates', path: '/flights/blackout-dates' },
    ]
  },
  {
    icon: Building2, label: 'Hotels', path: '',
    sub: [
      { label: 'All Hotels', path: '/hotels/all' },
      { label: 'Add New Hotel', path: '/hotels/add-hotel' },
      { label: 'Hotel Rates', path: '/hotels/rates' },
      { label: 'Hotel Images', path: '/hotels/images' },
      { label: 'Contracts', path: '/hotels/contracts' },
      { label: 'Bulk Upload', path: '/hotels/bulk-upload' },
    ]
  },
  {
    icon: Bus, label: 'Bus', path: '',
    sub: [
      { label: 'All Buses', path: '/bus/all' },
      { label: 'Add New Bus', path: '/bus/add-bus' },
      { label: 'Bus Operators', path: '/bus/operators' },
      { label: 'Routes', path: '/bus/routes' },
      { label: 'Schedules', path: '/bus/schedules' },
      { label: 'Seat Layouts', path: '/bus/seat-layouts' },
      { label: 'Amenities', path: '/bus/amenities' },
      { label: 'Bulk Upload', path: '/bus/bulk-upload' },
    ]
  },
  {
    icon: Train, label: 'Train', path: '',
    sub: [
      { label: 'All Trains', path: '/train/all' },
      { label: 'Add New Train', path: '/train/add-train' },
      { label: 'Running Trains', path: '/train/running' },
      { label: 'Routes & Stations', path: '/train/routes-stations' },
      { label: 'Schedules', path: '/train/schedules' },
      { label: 'Seat Layouts', path: '/train/seat-layouts' },
      { label: 'Classes', path: '/train/classes' },
      { label: 'Fare Management', path: '/train/fare-management' },
      { label: 'PNR Enquiry', path: '/train/pnr-enquiry' },
    ]
  },
  {
    icon: Package, label: 'Holiday Packages', path: '',
    sub: [
      { label: 'All Packages', path: '/holiday-packages/all' },
      { label: 'Add New Package', path: '/holiday-packages/add' },
      { label: 'Package Categories', path: '/holiday-packages/categories' },
      { label: 'Itinerary Builder', path: '/holiday-packages/itinerary-builder' },
    ]
  },
  {
    icon: Globe, label: 'Visa Services', path: '',
    sub: [
      { label: 'All Applications', path: '/visa-services/all' },
      { label: 'Add New Application', path: '/visa-services/add' },
      { label: 'Country Requirements', path: '/visa-services/country-requirements' },
      { label: 'Document Templates', path: '/visa-services/document-templates' },
    ]
  },
  {
    icon: FileText, label: 'Passport Services', path: '',
    sub: [
      { label: 'All Applications', path: '/passport-services/all' },
      { label: 'New Application', path: '/passport-services/new' },
      { label: 'Renewal Requests', path: '/passport-services/renewal' },
      { label: 'Status Tracking', path: '/passport-services/status' },
    ]
  },
  {
    icon: DollarSign, label: 'Forex Services', path: '',
    sub: [
      { label: 'Currency Rates', path: '/forex-services/rates' },
      { label: 'Forex Orders', path: '/forex-services/orders' },
      { label: 'Add Currency', path: '/forex-services/add-currency' },
      { label: 'Transaction History', path: '/forex-services/transactions' },
    ]
  },
  {
    icon: ShieldCheck, label: 'Travel Insurance', path: '',
    sub: [
      { label: 'All Policies', path: '/travel-insurance/all' },
      { label: 'Add New Plan', path: '/travel-insurance/add-plan' },
      { label: 'Claims', path: '/travel-insurance/claims' },
      { label: 'Providers', path: '/travel-insurance/providers' },
    ]
  },
  {
    icon: MapPin, label: 'Activities & Attractions', path: '',
    sub: [
      { label: 'All Activities', path: '/activities/all' },
      { label: 'Add New Activity', path: '/activities/add' },
      { label: 'Categories', path: '/activities/categories' },
      { label: 'Bookings', path: '/activities/bookings' },
    ]
  },
  {
    icon: Car, label: 'Cab & Transfers', path: '',
    sub: [
      { label: 'All Bookings', path: '/cab-transfers/all' },
      { label: 'Add New Vehicle', path: '/cab-transfers/add-vehicle' },
      { label: 'Drivers', path: '/cab-transfers/drivers' },
      { label: 'Fare Settings', path: '/cab-transfers/fare-settings' },
    ]
  },
  {
    icon: Ship, label: 'Cruise Management', path: '',
    sub: [
      { label: 'All Cruises', path: '/cruise/all' },
      { label: 'Add New Cruise', path: '/cruise/add' },
      { label: 'Cabin Types', path: '/cruise/cabin-types' },
      { label: 'Itineraries', path: '/cruise/itineraries' },
    ]
  },
  {
    icon: Landmark, label: 'Hajj & Umrah', path: '',
    sub: [
      { label: 'All Packages', path: '/hajj-umrah/all' },
      { label: 'Add New Package', path: '/hajj-umrah/add' },
      { label: 'Group Bookings', path: '/hajj-umrah/group-bookings' },
      { label: 'Documents', path: '/hajj-umrah/documents' },
    ]
  },
  {
    icon: Building, label: 'Corporate Travel', path: '',
    sub: [
      { label: 'Corporate Accounts', path: '/corporate-travel/accounts' },
      { label: 'Add New Account', path: '/corporate-travel/add-account' },
      { label: 'Travel Policies', path: '/corporate-travel/policies' },
      { label: 'Invoices', path: '/corporate-travel/invoices' },
    ]
  },
  {
    icon: Users, label: 'Agent Management', path: '',
    sub: [
      { label: 'All Agents', path: '/agents/all' },
      { label: 'Add New Agent', path: '/agents/add' },
      { label: 'Agent Approvals', path: '/agents/approvals' },
      { label: 'Agent Wallets', path: '/agents/wallets' },
    ]
  },
  {
    icon: Users, label: 'Customer Management', path: '',
    sub: [
      { label: 'All Customers', path: '/customers/all' },
      { label: 'Add New Customer', path: '/customers/add' },
      { label: 'Customer Wallets', path: '/customers/wallets' },
      { label: 'Feedback', path: '/customers/feedback' },
    ]
  },
  {
    icon: Wallet, label: 'Wallet & Finance', path: '',
    sub: [
      { label: 'Wallet Overview', path: '/wallet-finance/overview' },
      { label: 'Add Balance', path: '/wallet-finance/add-balance' },
      { label: 'Withdrawals', path: '/wallet-finance/withdrawals' },
      { label: 'Refunds', path: '/wallet-finance/refunds' },
    ]
  },
  {
    icon: TrendingUp, label: 'Commission Engine', path: '',
    sub: [
      { label: 'Commission Rules', path: '/commission/rules' },
      { label: 'Commission Reports', path: '/commission/reports' },
      { label: 'Payouts', path: '/commission/payouts' },
    ]
  },
  {
    icon: MessageSquare, label: 'CRM & Leads', path: '',
    sub: [
      { label: 'All Leads', path: '/crm-leads/all' },
      { label: 'Add New Lead', path: '/crm-leads/add' },
      { label: 'Follow-ups', path: '/crm-leads/follow-ups' },
      { label: 'Lead Sources', path: '/crm-leads/sources' },
    ]
  },
  {
    icon: ClipboardList, label: 'Booking Management', path: '',
    sub: [
      { label: 'All Bookings', path: '/bookings/all' },
      { label: 'Pending Bookings', path: '/bookings/pending' },
      { label: 'Cancelled Bookings', path: '/bookings/cancelled' },
    ]
  },
  {
    icon: BarChart3, label: 'Reports & Analytics', path: '',
    sub: [
      { label: 'Sales Report', path: '/reports/sales' },
      { label: 'Revenue Report', path: '/reports/revenue' },
      { label: 'Agent Performance', path: '/reports/agent-performance' },
      { label: 'Custom Report', path: '/reports/custom' },
    ]
  },
  {
    icon: Megaphone, label: 'Marketing & Promotions', path: '',
    sub: [
      { label: 'All Offers', path: '/marketing/offers' },
      { label: 'Add New Offer', path: '/marketing/add-offer' },
      { label: 'Coupon Codes', path: '/marketing/coupons' },
      { label: 'Email Campaigns', path: '/marketing/email-campaigns' },
    ]
  },
  {
    icon: Cog, label: 'API Management', path: '',
    sub: [
      { label: 'API Status', path: '/api-management/status' },
      { label: 'API Keys', path: '/api-management/keys' },
      { label: 'Webhooks', path: '/api-management/webhooks' },
      { label: 'Logs', path: '/api-management/logs' },
    ]
  },
  {
    icon: FileText, label: 'CMS Management', path: '',
    sub: [
      { label: 'Pages', path: '/cms/pages' },
      { label: 'Blogs', path: '/cms/blogs' },
      { label: 'Banners', path: '/cms/banners' },
      { label: 'SEO Settings', path: '/cms/seo-settings' },
    ]
  },
  {
    icon: Headphones, label: 'Support Desk', path: '',
    sub: [
      { label: 'All Tickets', path: '/support-desk/all' },
      { label: 'Open Tickets', path: '/support-desk/open' },
      { label: 'Pending Tickets', path: '/support-desk/pending' },
      { label: 'Resolved Tickets', path: '/support-desk/resolved' },
    ]
  },
  {
    icon: Lock, label: 'Roles & Permissions', path: '',
    sub: [
      { label: 'All Roles', path: '/roles-permissions/all' },
      { label: 'Add New Role', path: '/roles-permissions/add' },
      { label: 'Permissions Matrix', path: '/roles-permissions/matrix' },
    ]
  },
  {
    icon: Settings, label: 'System Settings', path: '',
    sub: [
      { label: 'General Settings', path: '/system-settings/general' },
      { label: 'Payment Gateway', path: '/system-settings/payment-gateway' },
      { label: 'Notification Settings', path: '/system-settings/notifications' },
      { label: 'Backup', path: '/system-settings/backup' },
    ]
  },
]

const customerMenu = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/customer/dashboard' },
  {
    icon: Plane, label: 'Flights', path: '',
    sub: [
      { label: 'Search Flights', path: '/customer/flights/search' },
      { label: 'My Flight Bookings', path: '/customer/flights/bookings' },
    ]
  },
  {
    icon: Building2, label: 'Hotels', path: '',
    sub: [
      { label: 'Search Hotels', path: '/customer/hotels/search' },
      { label: 'My Hotel Bookings', path: '/customer/hotels/bookings' },
    ]
  },
  {
    icon: Bus, label: 'Bus', path: '',
    sub: [
      { label: 'Search Buses', path: '/customer/bus/search' },
      { label: 'My Bus Tickets', path: '/customer/bus/bookings' },
    ]
  },
  {
    icon: Train, label: 'Train', path: '',
    sub: [
      { label: 'Search Trains', path: '/customer/train/search' },
      { label: 'PNR Status', path: '/customer/train/pnr-status' },
      { label: 'My Train Tickets', path: '/customer/train/bookings' },
    ]
  },
  {
    icon: Car, label: 'Cab & Transfers', path: '',
    sub: [
      { label: 'Book a Cab', path: '/customer/cab-transfers/book' },
      { label: 'My Cab Bookings', path: '/customer/cab-transfers/bookings' },
    ]
  },
  {
    icon: MapPin, label: 'Activities & Attractions', path: '',
    sub: [
      { label: 'Explore Activities', path: '/customer/activities/explore' },
      { label: 'My Activity Bookings', path: '/customer/activities/bookings' },
    ]
  },
  {
    icon: Package, label: 'Holiday Packages', path: '',
    sub: [
      { label: 'Browse Packages', path: '/customer/holiday-packages/browse' },
      { label: 'My Package Bookings', path: '/customer/holiday-packages/bookings' },
    ]
  },
  {
    icon: Ship, label: 'Cruise', path: '',
    sub: [
      { label: 'Browse Cruises', path: '/customer/cruise/browse' },
      { label: 'My Cruise Bookings', path: '/customer/cruise/bookings' },
    ]
  },
  {
    icon: Landmark, label: 'Hajj & Umrah', path: '',
    sub: [
      { label: 'Browse Packages', path: '/customer/hajj-umrah/browse' },
      { label: 'My Bookings', path: '/customer/hajj-umrah/bookings' },
    ]
  },
  {
    icon: Globe, label: 'Visa Services', path: '',
    sub: [
      { label: 'Apply for Visa', path: '/customer/visa/apply' },
      { label: 'Country Requirements', path: '/customer/visa/requirements' },
      { label: 'Track Application', path: '/customer/visa/status' },
    ]
  },
  {
    icon: FileText, label: 'Passport Services', path: '',
    sub: [
      { label: 'New Application', path: '/customer/passport/new' },
      { label: 'Renewal', path: '/customer/passport/renewal' },
      { label: 'Track Application', path: '/customer/passport/status' },
    ]
  },
  {
    icon: DollarSign, label: 'Forex Services', path: '',
    sub: [
      { label: 'Currency Rates', path: '/customer/forex/rates' },
      { label: 'Buy / Sell Forex', path: '/customer/forex/order' },
      { label: 'My Forex Orders', path: '/customer/forex/orders' },
    ]
  },
  {
    icon: ShieldCheck, label: 'Travel Insurance', path: '',
    sub: [
      { label: 'Buy Insurance', path: '/customer/travel-insurance/plans' },
      { label: 'My Policies', path: '/customer/travel-insurance/policies' },
      { label: 'Claims', path: '/customer/travel-insurance/claims' },
    ]
  },
  { icon: ClipboardList, label: 'My Bookings', path: '/customer/my-bookings' },
  { icon: Wallet, label: 'My Wallet', path: '/customer/wallet' },
  { icon: Megaphone, label: 'Offers', path: '/customer/offers' },
  { icon: Headphones, label: 'Support', path: '/customer/support' },
  { icon: User, label: 'My Profile', path: '/customer/profile' },
]

function Sidebar({ isOpen, onClose, role = 'admin' }) {
  const isCustomer = role === 'customer'
  const menuItems = isCustomer ? customerMenu : adminMenu

  const [openMenu, setOpenMenu] = useState(null)
  const location = useLocation()

  useEffect(() => {
    const activeParentItem = menuItems.find(
      (item) =>
        item.sub && item.sub.some((subItem) => subItem.path === location.pathname)
    )
    if (activeParentItem) {
      setOpenMenu(activeParentItem.label)
    }
  }, [location.pathname, menuItems])

  const toggleMenu = (label) => {
    setOpenMenu(openMenu === label ? null : label)
  }

  return (
    <>
      {/* Mobile Screen Backdrop Dimmer */}
      {isOpen && (
        <div
          onClick={onClose}
          className="lg:hidden fixed inset-0 bg-black/60 z-45 backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`w-64 h-screen bg-[#0a1e3f] text-white fixed left-0 top-0 flex flex-col z-50 transition-transform duration-300 ease-in-out shadow-xl ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 py-4 border-b border-blue-900/50 shrink-0 flex items-center justify-between h-16">
          <div>
            <h1 className="text-base font-bold leading-snug flex items-center gap-1">
              TOUR & TRAVEL <span className="text-blue-400">✈</span>
            </h1>
            <p className="text-[11px] text-gray-400 mt-0.5">{isCustomer ? 'Customer Panel' : 'Admin Panel'}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden text-gray-300 hover:text-white p-1 rounded-md cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2 pb-10 scrollbar-hide">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isDropdownOpen = openMenu === item.label
            const hasSub = item.sub && item.sub.length > 0

            const isActive = hasSub
              ? item.sub.some((s) => location.pathname === s.path)
              : location.pathname === item.path

            return (
              <div key={item.label}>
                <Link
                  to={item.path || '#'}
                  onClick={(e) => {
                    if (hasSub) {
                      e.preventDefault()
                      toggleMenu(item.label)
                    } else {
                      onClose()
                    }
                  }}
                  className={`flex items-center justify-between px-5 py-3 text-sm cursor-pointer transition ${
                    isDropdownOpen || isActive
                      ? 'bg-blue-600 text-white font-medium'
                      : 'text-gray-300 hover:bg-blue-900/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} className="shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {hasSub && (
                    <ChevronDown
                      size={16}
                      className={`shrink-0 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                    />
                  )}
                </Link>

                {hasSub && isDropdownOpen && (
                  <div className="bg-[#081733]">
                    {item.sub.map((subItem) => {
                      const isSubActive = location.pathname === subItem.path
                      return (
                        <Link
                          key={subItem.path}
                          to={subItem.path || '#'}
                          onClick={onClose}
                          className={`block pl-14 pr-5 py-2.5 text-[13px] cursor-pointer transition ${
                            isSubActive
                              ? 'text-white bg-blue-900/50 font-medium'
                              : 'text-gray-400 hover:text-white hover:bg-blue-900/30'
                          }`}
                        >
                          {subItem.label}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
      </aside>
    </>
  )
}

export default Sidebar