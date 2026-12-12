import { useState, useRef, useEffect } from 'react'
import {
  Calendar, CheckCircle2, Clock, XCircle, Users,
  Search, Eye, Pencil, Trash2, Plus, X,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, ChevronDown
} from 'lucide-react'

const statCardsBase = [
  { icon: Calendar, label: 'Total Bookings', color: 'bg-blue-600' },
  { icon: CheckCircle2, label: 'Confirmed', color: 'bg-green-500' },
  { icon: Clock, label: 'Upcoming', color: 'bg-orange-500' },
  { icon: XCircle, label: 'Cancelled', color: 'bg-red-500', negative: true },
]

const initialBookings = [
  { id: 1, bookingId: 'ACT-90101', customer: 'Rahul Sharma', activity: 'Scuba Diving Experience', destination: 'Andaman Islands', bookingDate: '2026-08-05', activityDate: '2026-08-20', guests: 2, amount: 7000, status: 'Confirmed' },
  { id: 2, bookingId: 'ACT-90102', customer: 'Priya Mehta', activity: 'Taj Mahal Guided Tour', destination: 'Agra', bookingDate: '2026-08-08', activityDate: '2026-08-15', guests: 4, amount: 3200, status: 'Confirmed' },
  { id: 3, bookingId: 'ACT-90103', customer: 'Amit Verma', activity: 'Paragliding in Bir Billing', destination: 'Himachal Pradesh', bookingDate: '2026-08-10', activityDate: '2026-08-25', guests: 1, amount: 2800, status: 'Pending' },
  { id: 4, bookingId: 'ACT-90104', customer: 'Neha Singh', activity: 'Backwater Houseboat Cruise', destination: 'Alleppey', bookingDate: '2026-08-11', activityDate: '2026-08-18', guests: 3, amount: 13500, status: 'Confirmed' },
  { id: 5, bookingId: 'ACT-90105', customer: 'Suresh Kumar', activity: 'Desert Safari with Dinner', destination: 'Jaisalmer', bookingDate: '2026-07-28', activityDate: '2026-08-02', guests: 2, amount: 4400, status: 'Completed' },
  { id: 6, bookingId: 'ACT-90106', customer: 'Kavita Rao', activity: 'Golden Temple Heritage Walk', destination: 'Amritsar', bookingDate: '2026-08-12', activityDate: '2026-08-14', guests: 5, amount: 2500, status: 'Cancelled' },
  { id: 7, bookingId: 'ACT-90107', customer: 'Vikram Joshi', activity: 'Kerala Ayurveda Spa Session', destination: 'Kochi', bookingDate: '2026-08-13', activityDate: '2026-08-22', guests: 2, amount: 6400, status: 'Confirmed' },
]

const statusOptions = ['Pending', 'Confirmed', 'Completed', 'Cancelled']
const tabs = ['All Bookings', 'Pending', 'Confirmed', 'Completed', 'Cancelled']
const ROWS_PER_PAGE = 5

const emptyForm = { customer: '', activity: '', destination: '', activityDate: '', guests: '', amount: '', status: 'Pending' }

// 🟢 Reusable Dropdown (Screen Bounds Safe)
function CustomSelect({ options, value, onChange, placeholder = "Select option", label }) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {label && <label className="text-[11px] text-gray-500 font-medium block mb-1">{label}</label>}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between border rounded-lg px-2.5 py-2 text-xs sm:text-sm text-gray-700 bg-white hover:bg-gray-50 focus:border-blue-500 outline-none transition"
      >
        <span className="truncate">{options.find(o => (typeof o === 'object' ? o.value : o) === value)?.label || value || placeholder}</span>
        <ChevronDown size={14} className={`text-gray-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-[60] max-h-40 overflow-y-auto py-1 text-xs sm:text-sm">
          {options.map((option) => {
            const val = typeof option === 'object' ? option.value : option
            const lbl = typeof option === 'object' ? option.label : option
            return (
              <div
                key={val}
                onClick={() => { onChange(val); setIsOpen(false) }}
                className={`px-3 py-2 cursor-pointer hover:bg-blue-50 ${value === val ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'}`}
              >
                {lbl}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function ActivityBookings() {
  const [bookings, setBookings] = useState(initialBookings)
  const [activeTab, setActiveTab] = useState('All Bookings')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [modalMode, setModalMode] = useState(null)
  const [activeBooking, setActiveBooking] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredBookings = bookings.filter((b) => {
    if (activeTab !== 'All Bookings' && b.status !== activeTab) return false
    if (searchTerm && !b.customer.toLowerCase().includes(searchTerm.toLowerCase()) && !b.bookingId.toLowerCase().includes(searchTerm.toLowerCase())) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / ROWS_PER_PAGE))
  const paginatedBookings = filteredBookings.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)

  const totalBookings = bookings.length
  const confirmedCount = bookings.filter((b) => b.status === 'Confirmed').length
  const upcomingCount = bookings.filter((b) => b.status === 'Confirmed' && new Date(b.activityDate) > new Date('2026-08-13')).length
  const cancelledCount = bookings.filter((b) => b.status === 'Cancelled').length

  const statCards = [
    { ...statCardsBase[0], value: totalBookings },
    { ...statCardsBase[1], value: confirmedCount },
    { ...statCardsBase[2], value: upcomingCount },
    { ...statCardsBase[3], value: cancelledCount },
  ]

  const openView = (b) => { setActiveBooking(b); setModalMode('view') }
  const openEdit = (b) => { setActiveBooking(b); setFormData({ ...b }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveBooking(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const handleSave = () => {
    if (!formData.customer.trim() || !formData.activity.trim()) return
    const payload = { ...formData, guests: Number(formData.guests) || 1, amount: Number(formData.amount) || 0 }

    if (modalMode === 'add') {
      const newBooking = { id: Date.now(), bookingId: `ACT-${90107 + bookings.length + 1}`, bookingDate: new Date().toISOString().split('T')[0], ...payload }
      setBookings((prev) => [newBooking, ...prev])
    } else if (modalMode === 'edit' && activeBooking) {
      setBookings((prev) => prev.map((b) => (b.id === activeBooking.id ? { ...b, ...payload } : b)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setBookings((prev) => prev.filter((b) => b.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const statusBadge = (status) => {
    const map = {
      'Confirmed': 'bg-green-100 text-green-600',
      'Pending': 'bg-orange-100 text-orange-600',
      'Completed': 'bg-blue-100 text-blue-600',
      'Cancelled': 'bg-red-100 text-red-600',
    }
    return map[status] || 'bg-gray-100 text-gray-500'
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

  const handleExport = () => {
    const headers = ['Booking ID', 'Customer', 'Activity', 'Destination', 'Activity Date', 'Guests', 'Amount', 'Status']
    const rows = filteredBookings.map((b) => [b.bookingId, b.customer, b.activity, b.destination, b.activityDate, b.guests, b.amount, b.status])
    const csvContent = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'activity_bookings_export.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Activity Bookings</h1>
         
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> New Booking
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {statCards.map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className={`${stat.color} text-white p-1.5 rounded-md shrink-0`}><Icon size={13} /></div>
                <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">{stat.label}</p>
              </div>
              <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{stat.value}</p>
            </div>
          )
        })}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <label className="text-[11px] text-gray-500 font-medium">Search</label>
        <div className="flex items-center gap-2 border rounded-lg px-2.5 py-2 mt-1 max-w-sm focus-within:border-blue-500 bg-white">
          <Search size={14} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Booking ID or customer..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1) }}
            className="text-xs sm:text-sm w-full outline-none bg-transparent"
          />
        </div>
      </div>

      {/* MOBILE */}
      <div className="sm:hidden space-y-3">
        <div className="flex items-center gap-3 text-xs overflow-x-auto scrollbar-hide pb-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setCurrentPage(1) }}
              className={`pb-1.5 border-b-2 whitespace-nowrap transition cursor-pointer ${
                activeTab === tab ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-gray-500'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        {paginatedBookings.length === 0 && <p className="text-center text-gray-400 py-6 text-xs sm:text-sm">No bookings found</p>}
        {paginatedBookings.map((b) => (
          <div key={b.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5">
            <div className="flex items-start justify-between mb-2 gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{b.customer}</p>
                <p className="text-[10px] sm:text-[11px] text-gray-400 truncate">{b.bookingId}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 ${statusBadge(b.status)}`}>{b.status}</span>
            </div>
            <p className="text-xs text-gray-700 mb-1 truncate">{b.activity}</p>
            <p className="text-[10px] sm:text-[11px] text-gray-400 mb-2 truncate">{b.destination} · {formatDate(b.activityDate)}</p>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span className="flex items-center gap-1"><Users size={11} className="shrink-0" /> {b.guests} guests</span>
              <span className="font-semibold text-gray-800">₹{b.amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-end gap-1 mt-3 pt-2 border-t border-gray-50 text-gray-500">
              <button onClick={() => openView(b)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                <Eye size={15} />
              </button>
              <button onClick={() => openEdit(b)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                <Pencil size={15} />
              </button>
              <button onClick={() => confirmDelete(b.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP */}
      <div className="hidden sm:block bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-4 text-xs">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setCurrentPage(1) }}
                className={`pb-1.5 border-b-2 transition ${
                  activeTab === tab ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <button onClick={handleExport} className="flex items-center gap-1 border text-xs text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition">
            <Download size={13} /> Export
          </button>
        </div>
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs sm:text-sm min-w-[700px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">Booking ID</th>
                <th className="pb-2 font-normal pr-3">Customer</th>
                <th className="pb-2 font-normal pr-3">Activity</th>
                <th className="pb-2 font-normal pr-3">Activity Date</th>
                <th className="pb-2 font-normal pr-3">Guests</th>
                <th className="pb-2 font-normal pr-3">Amount (₹)</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedBookings.length === 0 && <tr><td colSpan={8} className="text-center text-gray-400 py-6">No bookings found</td></tr>}
              {paginatedBookings.map((b) => (
                <tr key={b.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-semibold text-gray-800 whitespace-nowrap">{b.bookingId}</td>
                  <td className="py-2.5 pr-3 text-gray-700 whitespace-nowrap">{b.customer}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <p className="text-gray-700">{b.activity}</p>
                    <p className="text-[10px] text-gray-400">{b.destination}</p>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{formatDate(b.activityDate)}</td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{b.guests}</td>
                  <td className="py-2.5 pr-3 font-medium text-gray-800 whitespace-nowrap">{b.amount.toLocaleString()}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap"><span className={`px-2 py-0.5 rounded-full text-[10px] ${statusBadge(b.status)}`}>{b.status}</span></td>
                  <td className="py-2.5 whitespace-nowrap">
                    <div className="flex items-center gap-1 text-gray-500">
                      <button onClick={() => openView(b)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                        <Eye size={15} />
                      </button>
                      <button onClick={() => openEdit(b)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => confirmDelete(b.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 text-xs text-gray-500">
          <p className="text-center sm:text-left">Showing {filteredBookings.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1} to {Math.min(currentPage * ROWS_PER_PAGE, filteredBookings.length)} of {filteredBookings.length} entries</p>
          <div className="flex items-center gap-1">
            <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"><ChevronsLeft size={14} /></button>
            <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"><ChevronLeft size={14} /></button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} onClick={() => setCurrentPage(page)} className={`w-7 h-7 rounded ${currentPage === page ? 'bg-blue-600 text-white' : 'border hover:bg-gray-50'}`}>{page}</button>
            ))}
            <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"><ChevronRight size={14} /></button>
            <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"><ChevronsRight size={14} /></button>
          </div>
        </div>
      </div>

      {modalMode === 'view' && activeBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Booking Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Booking ID" value={activeBooking.bookingId} />
              <Row label="Customer" value={activeBooking.customer} />
              <Row label="Activity" value={activeBooking.activity} />
              <Row label="Destination" value={activeBooking.destination} />
              <Row label="Booking Date" value={formatDate(activeBooking.bookingDate)} />
              <Row label="Activity Date" value={formatDate(activeBooking.activityDate)} />
              <Row label="Guests" value={activeBooking.guests} />
              <Row label="Amount" value={`₹${activeBooking.amount.toLocaleString()}`} />
              <Row label="Status" value={activeBooking.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200 font-medium">Close</button>
          </div>
        </div>
      )}

      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">{modalMode === 'add' ? 'New Booking' : 'Edit Booking'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2"><Field label="Customer Name *" value={formData.customer} onChange={(v) => handleFormChange('customer', v)} /></div>
              <div className="sm:col-span-2"><Field label="Activity Name *" value={formData.activity} onChange={(v) => handleFormChange('activity', v)} /></div>
              <Field label="Destination" value={formData.destination} onChange={(v) => handleFormChange('destination', v)} />
              <Field label="Activity Date" type="date" value={formData.activityDate} onChange={(v) => handleFormChange('activityDate', v)} />
              <Field label="Number of Guests" type="number" value={formData.guests} onChange={(v) => handleFormChange('guests', v)} />
              <Field label="Amount (₹)" type="number" value={formData.amount} onChange={(v) => handleFormChange('amount', v)} />
              <div className="sm:col-span-2">
                <CustomSelect
                  label="Status"
                  value={formData.status}
                  onChange={(val) => handleFormChange('status', val)}
                  options={statusOptions.map((s) => ({ value: s, label: s }))}
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">{modalMode === 'add' ? 'Create Booking' : 'Save Changes'}</button>
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Booking?</h3>
            <p className="text-xs sm:text-sm text-gray-500 mb-5">This action cannot be undone.</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <button onClick={handleDelete} className="flex-1 bg-red-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-red-700 font-medium">Delete</button>
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between border-b border-gray-100 pb-1.5 gap-2">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-800 text-right">{value}</span>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="text-[11px] text-gray-500 font-medium">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 text-xs sm:text-sm bg-white"
      />
    </div>
  )
}

export default ActivityBookings