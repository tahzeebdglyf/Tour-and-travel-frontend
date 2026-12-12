import { useState, useRef, useEffect } from 'react'
import {
  Building2, CheckCircle2, XCircle, IndianRupee, TrendingUp,
  Search, Eye, Pencil, Trash2, Plus, X, Star,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, ChevronDown
} from 'lucide-react'

const statCardsBase = [
  { icon: Building2, label: 'Total Hotels', change: '+12.35%', color: 'bg-purple-600' },
  { icon: CheckCircle2, label: 'Active Hotels', change: '+11.25%', color: 'bg-green-500' },
  { icon: Building2, label: 'Total Bookings (Today)', change: '+13.45%', color: 'bg-orange-500' },
  { icon: IndianRupee, label: 'Total Revenue (Today)', change: '+18.35%', color: 'bg-blue-600' },
  { icon: TrendingUp, label: 'Avg Daily Rate (Today)', change: '+7.25%', color: 'bg-cyan-600' },
  { icon: XCircle, label: 'Cancelled Bookings', change: '-5.25%', color: 'bg-red-500', negative: true },
]

const initialHotels = [
  { id: 1, name: 'The Leela Palace', code: 'HTL10001', city: 'New Delhi', country: 'India', rating: 5, type: 'Luxury', contractStatus: 'Contracted', rooms: 254, rate: 12500, status: 'Active' },
  { id: 2, name: 'Taj Lands End', code: 'HTL10002', city: 'Mumbai', country: 'India', rating: 4.5, type: 'Luxury', contractStatus: 'Contracted', rooms: 493, rate: 11200, status: 'Active' },
  { id: 3, name: 'Radisson Blu Plaza', code: 'HTL10003', city: 'Delhi', country: 'India', rating: 4, type: 'Business', contractStatus: 'Contracted', rooms: 261, rate: 7800, status: 'Active' },
  { id: 4, name: 'Novotel Goa Resort', code: 'HTL10004', city: 'Goa', country: 'India', rating: 4, type: 'Resort', contractStatus: 'Contracted', rooms: 206, rate: 6500, status: 'Active' },
  { id: 5, name: 'ibis Bengaluru City', code: 'HTL10005', city: 'Bangalore', country: 'India', rating: 3.5, type: 'Budget', contractStatus: 'Contracted', rooms: 195, rate: 3200, status: 'Active' },
  { id: 6, name: 'Hotel Grand Millennium', code: 'HTL10006', city: 'Dubai', country: 'UAE', rating: 5, type: 'Luxury', contractStatus: 'Contracted', rooms: 337, rate: 15000, status: 'Active' },
  { id: 7, name: 'Marina Bay Sands', code: 'HTL10007', city: 'Singapore', country: 'Singapore', rating: 5, type: 'Luxury', contractStatus: 'Contracted', rooms: 2561, rate: 22500, status: 'Active' },
  { id: 8, name: 'Hilton Garden Inn', code: 'HTL10008', city: 'Bangkok', country: 'Thailand', rating: 4, type: 'Business', contractStatus: 'Contracted', rooms: 320, rate: 5600, status: 'Active' },
  { id: 9, name: 'Fairfield by Marriott', code: 'HTL10009', city: 'Jakarta', country: 'Indonesia', rating: 4, type: 'Business', contractStatus: 'Non-Contracted', rooms: 194, rate: 4200, status: 'Inactive' },
  { id: 10, name: 'OYO Flagship Hotel', code: 'HTL10010', city: 'Jaipur', country: 'India', rating: 2.5, type: 'Budget', contractStatus: 'Non-Contracted', rooms: 120, rate: 1800, status: 'Inactive' },
]

const tabs = ['All Hotels', 'Domestic', 'International', 'Contracted', 'Non-Contracted', 'Inactive Hotels']
const ROWS_PER_PAGE = 5

const emptyForm = {
  name: '', code: '', city: '', country: '', rating: '', type: 'Business',
  contractStatus: 'Non-Contracted', rooms: '', rate: '', status: 'Active'
}

// 🟢 Reusable Safe Dropdown (Screen Bounds ke Andar Rehta Hai)
function CustomSelect({ options, value, onChange, placeholder = "Select option" }) {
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
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between mt-1 border rounded-lg px-2.5 py-2 text-xs sm:text-sm text-gray-700 bg-white hover:bg-gray-50 focus:border-blue-500 outline-none transition"
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown size={14} className={`text-gray-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-[60] max-h-40 overflow-y-auto py-1 text-xs sm:text-sm">
          <div
            onClick={() => { onChange(''); setIsOpen(false) }}
            className={`px-3 py-2 cursor-pointer hover:bg-blue-50 ${!value ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'}`}
          >
            {placeholder}
          </div>
          {options.map((option) => (
            <div
              key={option}
              onClick={() => { onChange(option); setIsOpen(false) }}
              className={`px-3 py-2 cursor-pointer hover:bg-blue-50 ${value === option ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'}`}
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function AllHotels() {
  const [hotels, setHotels] = useState(initialHotels)
  const [activeTab, setActiveTab] = useState('All Hotels')
  const [filters, setFilters] = useState({ city: '', country: '', type: '', status: '' })
  const [appliedFilters, setAppliedFilters] = useState({ city: '', country: '', type: '', status: '' })
  const [selectedRows, setSelectedRows] = useState([])
  const [currentPage, setCurrentPage] = useState(1)

  const [modalMode, setModalMode] = useState(null)
  const [activeHotel, setActiveHotel] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredHotels = hotels.filter((h) => {
    if (activeTab === 'Domestic' && h.country !== 'India') return false
    if (activeTab === 'International' && h.country === 'India') return false
    if (activeTab === 'Contracted' && h.contractStatus !== 'Contracted') return false
    if (activeTab === 'Non-Contracted' && h.contractStatus !== 'Non-Contracted') return false
    if (activeTab === 'Inactive Hotels' && h.status !== 'Inactive') return false

    if (appliedFilters.city && !h.city.toLowerCase().includes(appliedFilters.city.toLowerCase())) return false
    if (appliedFilters.country && h.country !== appliedFilters.country) return false
    if (appliedFilters.type && h.type !== appliedFilters.type) return false
    if (appliedFilters.status && h.status !== appliedFilters.status) return false

    return true
  })

  const totalPages = Math.max(1, Math.ceil(filteredHotels.length / ROWS_PER_PAGE))
  const paginatedHotels = filteredHotels.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  )

  const uniqueCountries = [...new Set(hotels.map((h) => h.country))]
  const uniqueTypes = [...new Set(hotels.map((h) => h.type))]

  const totalHotels = hotels.length
  const activeHotels = hotels.filter((h) => h.status === 'Active').length
  const avgRate = hotels.length > 0 ? Math.round(hotels.reduce((sum, h) => sum + Number(h.rate), 0) / hotels.length) : 0
  const cancelledCount = hotels.filter((h) => h.status === 'Inactive').length

  const statCards = [
    { ...statCardsBase[0], value: totalHotels.toLocaleString() },
    { ...statCardsBase[1], value: activeHotels.toLocaleString() },
    { ...statCardsBase[2], value: '2,185' },
    { ...statCardsBase[3], value: '₹ 1,25,78,900' },
    { ...statCardsBase[4], value: `₹ ${avgRate.toLocaleString()}` },
    { ...statCardsBase[5], value: cancelledCount.toString() },
  ]

  const handleSearch = () => {
    setAppliedFilters(filters)
    setCurrentPage(1)
  }

  const handleReset = () => {
    setFilters({ city: '', country: '', type: '', status: '' })
    setAppliedFilters({ city: '', country: '', type: '', status: '' })
    setCurrentPage(1)
  }

  const toggleSelectRow = (id) => {
    setSelectedRows((prev) => prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id])
  }

  const toggleSelectAll = () => {
    if (selectedRows.length === paginatedHotels.length) {
      setSelectedRows([])
    } else {
      setSelectedRows(paginatedHotels.map((h) => h.id))
    }
  }

  const openView = (h) => { setActiveHotel(h); setModalMode('view') }
  const openEdit = (h) => { setActiveHotel(h); setFormData({ ...h }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveHotel(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.name.trim() || !formData.city.trim()) return

    const payload = {
      ...formData,
      rating: Number(formData.rating) || 0,
      rooms: Number(formData.rooms) || 0,
      rate: Number(formData.rate) || 0,
    }

    if (modalMode === 'add') {
      setHotels((prev) => [{ id: Date.now(), ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeHotel) {
      setHotels((prev) => prev.map((h) => (h.id === activeHotel.id ? { ...h, ...payload } : h)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setHotels((prev) => prev.filter((h) => h.id !== deleteConfirmId))
    setSelectedRows((prev) => prev.filter((r) => r !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const handleExport = () => {
    const headers = ['Hotel Name', 'Code', 'City', 'Country', 'Rating', 'Type', 'Rooms', 'Rate', 'Status']
    const rows = filteredHotels.map((h) => [h.name, h.code, h.city, h.country, h.rating, h.type, h.rooms, h.rate, h.status])
    const csvContent = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'hotels_export.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Hotel Management</h1>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleExport}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 border text-gray-600 text-xs sm:text-sm px-3.5 py-2 rounded-lg hover:bg-gray-50 transition"
          >
            <Download size={15} /> Import Hotels
          </button>
          <button
            onClick={openAdd}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <Plus size={16} /> Add New Hotel
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {statCards.map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
              <div className="flex items-center gap-2">
                <div className={`${stat.color} text-white p-1.5 rounded-md shrink-0`}>
                  <Icon size={14} />
                </div>
                <p className="text-[11px] text-gray-500 leading-tight truncate">{stat.label}</p>
              </div>
              <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{stat.value}</p>
              <p className={`text-[10px] mt-0.5 ${stat.negative ? 'text-red-500' : 'text-green-500'}`}>
                {stat.change} <span className="text-gray-400 hidden xs:inline">vs last month</span>
              </p>
            </div>
          )
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label className="text-[11px] text-gray-500">City</label>
            <input
              type="text"
              placeholder="e.g. Delhi"
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
              className="w-full mt-1 border rounded-lg px-2.5 py-2 text-xs sm:text-sm text-gray-600 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-[11px] text-gray-500">Country</label>
            <CustomSelect
              options={uniqueCountries}
              value={filters.country}
              onChange={(val) => setFilters({ ...filters, country: val })}
              placeholder="All Countries"
            />
          </div>
          <div>
            <label className="text-[11px] text-gray-500">Hotel Type</label>
            <CustomSelect
              options={uniqueTypes}
              value={filters.type}
              onChange={(val) => setFilters({ ...filters, type: val })}
              placeholder="All Types"
            />
          </div>
          <div>
            <label className="text-[11px] text-gray-500">Status</label>
            <CustomSelect
              options={['Active', 'Inactive']}
              value={filters.status}
              onChange={(val) => setFilters({ ...filters, status: val })}
              placeholder="All Status"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-3">
          <button
            onClick={handleSearch}
            className="bg-blue-600 text-white text-xs px-4 py-1.5 rounded-lg hover:bg-blue-700 transition flex items-center gap-1"
          >
            <Search size={13} /> Search
          </button>
          <button
            onClick={handleReset}
            className="border text-gray-600 text-xs px-4 py-1.5 rounded-lg hover:bg-gray-50 transition"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="flex items-center gap-2 sm:gap-4 text-xs overflow-x-auto scrollbar-hide w-full sm:w-auto pb-1">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setCurrentPage(1) }}
                className={`pb-1.5 border-b-2 whitespace-nowrap transition ${
                  activeTab === tab
                    ? 'border-blue-600 text-blue-600 font-medium'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-1 border text-xs text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition ml-auto sm:ml-0"
          >
            <Download size={13} /> Export
          </button>
        </div>

        {selectedRows.length > 0 && (
          <div className="bg-blue-50 text-blue-700 text-xs px-3 py-2 rounded-lg mb-3 flex items-center justify-between">
            <span>{selectedRows.length} hotel(s) selected</span>
            <button
              onClick={() => {
                setHotels((prev) => prev.filter((h) => !selectedRows.includes(h.id)))
                setSelectedRows([])
              }}
              className="text-red-600 font-medium hover:underline"
            >
              Delete Selected
            </button>
          </div>
        )}

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs min-w-[700px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">
                  <input
                    type="checkbox"
                    checked={paginatedHotels.length > 0 && selectedRows.length === paginatedHotels.length}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th className="pb-2 font-normal pr-3">Hotel Name</th>
                <th className="pb-2 font-normal pr-3">Hotel Code</th>
                <th className="pb-2 font-normal pr-3">City, Country</th>
                <th className="pb-2 font-normal pr-3">Rating</th>
                <th className="pb-2 font-normal pr-3">Type</th>
                <th className="pb-2 font-normal pr-3">Rooms</th>
                <th className="pb-2 font-normal pr-3">Avg Rate (₹)</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedHotels.length === 0 && (
                <tr><td colSpan={10} className="text-center text-gray-400 py-6">No hotels found</td></tr>
              )}
              {paginatedHotels.map((h) => (
                <tr key={h.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3">
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(h.id)}
                      onChange={() => toggleSelectRow(h.id)}
                    />
                  </td>
                  <td className="py-2.5 pr-3 font-semibold text-gray-800">{h.name}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{h.code}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{h.city}, {h.country}</td>
                  <td className="py-2.5 pr-3">
                    <span className="flex items-center gap-1 text-gray-700">
                      <Star size={12} className="text-yellow-400 fill-yellow-400 shrink-0" /> {h.rating}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600">{h.type}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{h.rooms}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{h.rate.toLocaleString()}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                      h.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      {h.status}
                    </span>
                  </td>
                  {/* 🔴 Action Buttons with Mobile Touch Targets */}
                  <td className="py-2.5">
                    <div className="flex items-center gap-1 text-gray-500">
                      <button onClick={() => openView(h)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                        <Eye size={15} />
                      </button>
                      <button onClick={() => openEdit(h)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => confirmDelete(h.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 text-xs text-gray-500">
          <p className="text-center sm:text-left">
            Showing {filteredHotels.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ROWS_PER_PAGE, filteredHotels.length)} of {filteredHotels.length} entries
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40">
              <ChevronsLeft size={14} />
            </button>
            <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40">
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded ${currentPage === page ? 'bg-blue-600 text-white' : 'border hover:bg-gray-50'}`}
              >
                {page}
              </button>
            ))}
            <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40">
              <ChevronRight size={14} />
            </button>
            <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40">
              <ChevronsRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeHotel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Hotel Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Hotel Name" value={activeHotel.name} />
              <Row label="Hotel Code" value={activeHotel.code} />
              <Row label="City" value={activeHotel.city} />
              <Row label="Country" value={activeHotel.country} />
              <Row label="Rating" value={`${activeHotel.rating} / 5`} />
              <Row label="Type" value={activeHotel.type} />
              <Row label="Contract Status" value={activeHotel.contractStatus} />
              <Row label="Total Rooms" value={activeHotel.rooms} />
              <Row label="Avg Rate" value={`₹ ${activeHotel.rate.toLocaleString()}`} />
              <Row label="Status" value={activeHotel.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Close</button>
          </div>
        </div>
      )}

      {/* 🔴 Add/Edit Modal (Ab isme saare Dropdowns Responsive CustomSelect Hain) */}
      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">
              {modalMode === 'add' ? 'Add New Hotel' : 'Edit Hotel'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2">
                <Field label="Hotel Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              </div>
              <Field label="Hotel Code" value={formData.code} onChange={(v) => handleFormChange('code', v)} />
              <Field label="City *" value={formData.city} onChange={(v) => handleFormChange('city', v)} />
              <Field label="Country" value={formData.country} onChange={(v) => handleFormChange('country', v)} />
              <Field label="Rating (out of 5)" type="number" value={formData.rating} onChange={(v) => handleFormChange('rating', v)} />
              
              <div>
                <label className="text-[11px] text-gray-500">Hotel Type</label>
                <CustomSelect
                  options={['Luxury', 'Business', 'Resort', 'Budget']}
                  value={formData.type}
                  onChange={(val) => handleFormChange('type', val)}
                />
              </div>

              <div>
                <label className="text-[11px] text-gray-500">Contract Status</label>
                <CustomSelect
                  options={['Contracted', 'Non-Contracted']}
                  value={formData.contractStatus}
                  onChange={(val) => handleFormChange('contractStatus', val)}
                />
              </div>

              <Field label="Total Rooms" type="number" value={formData.rooms} onChange={(v) => handleFormChange('rooms', v)} />
              <Field label="Avg Rate (₹)" type="number" value={formData.rate} onChange={(v) => handleFormChange('rate', v)} />
              
              <div className="sm:col-span-2">
                <label className="text-[11px] text-gray-500">Status</label>
                <CustomSelect
                  options={['Active', 'Inactive']}
                  value={formData.status}
                  onChange={(val) => handleFormChange('status', val)}
                />
              </div>
            </div>

            <div className="flex gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700">
                {modalMode === 'add' ? 'Add Hotel' : 'Save Changes'}
              </button>
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Hotel?</h3>
            <p className="text-xs sm:text-sm text-gray-500 mb-5">This action cannot be undone.</p>
            <div className="flex gap-2">
              <button onClick={handleDelete} className="flex-1 bg-red-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-red-700">Delete</button>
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
    <div className="flex justify-between border-b pb-1.5">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-800">{value}</span>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="text-[11px] text-gray-500">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 text-xs sm:text-sm bg-white"
      />
    </div>
  )
}

export default AllHotels