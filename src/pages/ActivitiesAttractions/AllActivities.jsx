import { useState, useRef, useEffect } from 'react'
import {
  MapPin, Star, Clock, Users, CheckCircle2,
  Search, Eye, Pencil, Trash2, Plus, X,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, ChevronDown
} from 'lucide-react'

const statCardsBase = [
  { icon: MapPin, label: 'Total Activities', color: 'bg-blue-600' },
  { icon: CheckCircle2, label: 'Active Activities', color: 'bg-green-500' },
  { icon: Users, label: 'Total Bookings (Month)', color: 'bg-purple-600' },
  { icon: Star, label: 'Avg Rating', color: 'bg-orange-500' },
]

const initialActivities = [
  { id: 1, name: 'Scuba Diving Experience', destination: 'Andaman Islands', category: 'Adventure', duration: '3 hours', price: 3500, rating: 4.7, reviews: 234, bookings: 156, status: 'Active' },
  { id: 2, name: 'Taj Mahal Guided Tour', destination: 'Agra', category: 'Sightseeing', duration: '4 hours', price: 800, rating: 4.8, reviews: 512, bookings: 890, status: 'Active' },
  { id: 3, name: 'Paragliding in Bir Billing', destination: 'Himachal Pradesh', category: 'Adventure', duration: '30 mins', price: 2800, rating: 4.6, reviews: 189, bookings: 245, status: 'Active' },
  { id: 4, name: 'Backwater Houseboat Cruise', destination: 'Alleppey', category: 'Leisure', duration: '6 hours', price: 4500, rating: 4.5, reviews: 178, bookings: 312, status: 'Active' },
  { id: 5, name: 'Desert Safari with Dinner', destination: 'Jaisalmer', category: 'Adventure', duration: '5 hours', price: 2200, rating: 4.4, reviews: 267, bookings: 198, status: 'Active' },
  { id: 6, name: 'Golden Temple Heritage Walk', destination: 'Amritsar', category: 'Sightseeing', duration: '2 hours', price: 500, rating: 4.9, reviews: 401, bookings: 567, status: 'Active' },
  { id: 7, name: 'Snorkeling at Havelock', destination: 'Andaman Islands', category: 'Adventure', duration: '2 hours', price: 1800, rating: 4.3, reviews: 145, bookings: 89, status: 'Inactive' },
  { id: 8, name: 'Kerala Ayurveda Spa Session', destination: 'Kochi', category: 'Wellness', duration: '2 hours', price: 3200, rating: 4.6, reviews: 98, bookings: 76, status: 'Active' },
]

const categoryOptions = ['Adventure', 'Sightseeing', 'Leisure', 'Wellness', 'Cultural', 'Wildlife']
const tabs = ['All Activities', 'Adventure', 'Sightseeing', 'Leisure', 'Wellness']
const ROWS_PER_PAGE = 5

const emptyForm = { name: '', destination: '', category: 'Sightseeing', duration: '', price: '', status: 'Active' }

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

function AllActivities() {
  const [activities, setActivities] = useState(initialActivities)
  const [activeTab, setActiveTab] = useState('All Activities')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [modalMode, setModalMode] = useState(null)
  const [activeActivity, setActiveActivity] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredActivities = activities.filter((a) => {
    if (activeTab !== 'All Activities' && a.category !== activeTab) return false
    if (searchTerm && !a.name.toLowerCase().includes(searchTerm.toLowerCase()) && !a.destination.toLowerCase().includes(searchTerm.toLowerCase())) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filteredActivities.length / ROWS_PER_PAGE))
  const paginatedActivities = filteredActivities.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)

  const totalActivities = activities.length
  const activeActivities = activities.filter((a) => a.status === 'Active').length
  const totalBookings = activities.reduce((sum, a) => sum + a.bookings, 0)
  const avgRating = (activities.reduce((sum, a) => sum + a.rating, 0) / activities.length).toFixed(1)

  const statCards = [
    { ...statCardsBase[0], value: totalActivities },
    { ...statCardsBase[1], value: activeActivities },
    { ...statCardsBase[2], value: totalBookings },
    { ...statCardsBase[3], value: avgRating },
  ]

  const openView = (a) => { setActiveActivity(a); setModalMode('view') }
  const openEdit = (a) => { setActiveActivity(a); setFormData({ ...a }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveActivity(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const handleSave = () => {
    if (!formData.name.trim() || !formData.destination.trim()) return
    const payload = { ...formData, price: Number(formData.price) || 0 }

    if (modalMode === 'add') {
      setActivities((prev) => [{ id: Date.now(), rating: 0, reviews: 0, bookings: 0, ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeActivity) {
      setActivities((prev) => prev.map((a) => (a.id === activeActivity.id ? { ...a, ...payload } : a)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setActivities((prev) => prev.filter((a) => a.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setActivities((prev) => prev.map((a) => a.id === id ? { ...a, status: a.status === 'Active' ? 'Inactive' : 'Active' } : a))
  }

  const categoryColor = {
    Adventure: 'bg-orange-50 text-orange-600',
    Sightseeing: 'bg-blue-50 text-blue-600',
    Leisure: 'bg-green-50 text-green-600',
    Wellness: 'bg-purple-50 text-purple-600',
    Cultural: 'bg-pink-50 text-pink-600',
    Wildlife: 'bg-teal-50 text-teal-600',
  }

  const handleExport = () => {
    const headers = ['Name', 'Destination', 'Category', 'Duration', 'Price', 'Rating', 'Bookings', 'Status']
    const rows = filteredActivities.map((a) => [a.name, a.destination, a.category, a.duration, a.price, a.rating, a.bookings, a.status])
    const csvContent = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'activities_export.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Activities & Attractions</h1>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
            Dashboard <span className="mx-1">›</span> Activities & Attractions <span className="mx-1">›</span> All Activities
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Activity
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
            placeholder="Search activity or destination..."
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
        {paginatedActivities.length === 0 && <p className="text-center text-gray-400 py-6 text-xs sm:text-sm">No activities found</p>}
        {paginatedActivities.map((a) => (
          <div key={a.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5">
            <div className="flex items-start justify-between mb-2 gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{a.name}</p>
                <p className="text-[10px] sm:text-[11px] text-gray-400 flex items-center gap-1 truncate"><MapPin size={10} className="shrink-0" /> {a.destination}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 ${a.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>{a.status}</span>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${categoryColor[a.category]}`}>{a.category}</span>
              <span className="text-[10px] sm:text-[11px] text-gray-500 flex items-center gap-1"><Clock size={10} className="shrink-0" /> {a.duration}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span className="flex items-center gap-1"><Star size={11} className="text-yellow-400 fill-yellow-400 shrink-0" /> {a.rating} ({a.reviews})</span>
              <span className="font-semibold text-gray-800">₹{a.price}</span>
            </div>
            <div className="flex justify-end gap-1 mt-3 pt-2 border-t border-gray-50 text-gray-500">
              <button onClick={() => openView(a)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                <Eye size={15} />
              </button>
              <button onClick={() => openEdit(a)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                <Pencil size={15} />
              </button>
              <button onClick={() => confirmDelete(a.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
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
                <th className="pb-2 font-normal pr-3">Activity</th>
                <th className="pb-2 font-normal pr-3">Destination</th>
                <th className="pb-2 font-normal pr-3">Category</th>
                <th className="pb-2 font-normal pr-3">Duration</th>
                <th className="pb-2 font-normal pr-3">Rating</th>
                <th className="pb-2 font-normal pr-3">Price (₹)</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedActivities.length === 0 && <tr><td colSpan={8} className="text-center text-gray-400 py-6">No activities found</td></tr>}
              {paginatedActivities.map((a) => (
                <tr key={a.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-gray-800">{a.name}</p>
                    <p className="text-[10px] text-gray-400">{a.bookings} bookings</p>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{a.destination}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${categoryColor[a.category]}`}>{a.category}</span>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{a.duration}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span className="flex items-center gap-1 text-gray-700">
                      <Star size={12} className="text-yellow-400 fill-yellow-400 shrink-0" /> {a.rating} <span className="text-gray-400">({a.reviews})</span>
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 font-medium text-gray-800 whitespace-nowrap">{a.price}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <button onClick={() => toggleStatus(a.id)} className={`px-2 py-0.5 rounded-full text-[10px] cursor-pointer ${a.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {a.status}
                    </button>
                  </td>
                  <td className="py-2.5 whitespace-nowrap">
                    <div className="flex items-center gap-1 text-gray-500">
                      <button onClick={() => openView(a)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                        <Eye size={15} />
                      </button>
                      <button onClick={() => openEdit(a)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => confirmDelete(a.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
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
          <p className="text-center sm:text-left">Showing {filteredActivities.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1} to {Math.min(currentPage * ROWS_PER_PAGE, filteredActivities.length)} of {filteredActivities.length} entries</p>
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

      {modalMode === 'view' && activeActivity && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Activity Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Name" value={activeActivity.name} />
              <Row label="Destination" value={activeActivity.destination} />
              <Row label="Category" value={activeActivity.category} />
              <Row label="Duration" value={activeActivity.duration} />
              <Row label="Price" value={`₹${activeActivity.price}`} />
              <Row label="Rating" value={`${activeActivity.rating} / 5 (${activeActivity.reviews} reviews)`} />
              <Row label="Total Bookings" value={activeActivity.bookings} />
              <Row label="Status" value={activeActivity.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200 font-medium">Close</button>
          </div>
        </div>
      )}

      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">{modalMode === 'add' ? 'Add New Activity' : 'Edit Activity'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2"><Field label="Activity Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} /></div>
              <Field label="Destination *" value={formData.destination} onChange={(v) => handleFormChange('destination', v)} />
              <CustomSelect
                label="Category"
                value={formData.category}
                onChange={(val) => handleFormChange('category', val)}
                options={categoryOptions.map((c) => ({ value: c, label: c }))}
              />
              <Field label="Duration (e.g. 2 hours)" value={formData.duration} onChange={(v) => handleFormChange('duration', v)} />
              <Field label="Price (₹)" type="number" value={formData.price} onChange={(v) => handleFormChange('price', v)} />
              <div className="sm:col-span-2">
                <CustomSelect
                  label="Status"
                  value={formData.status}
                  onChange={(val) => handleFormChange('status', val)}
                  options={[
                    { value: 'Active', label: 'Active' },
                    { value: 'Inactive', label: 'Inactive' },
                  ]}
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">{modalMode === 'add' ? 'Add Activity' : 'Save Changes'}</button>
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Activity?</h3>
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

export default AllActivities