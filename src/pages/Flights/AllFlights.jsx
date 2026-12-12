import { useState, useRef, useEffect } from 'react'
import {
  Plane, MapPin, Building2, Calendar, IndianRupee, XCircle,
  Search, Eye, Pencil, Trash2, ChevronLeft, ChevronRight,
  ChevronsLeft, ChevronsRight, Download, Settings2, Plus, X, ChevronDown
} from 'lucide-react'

const statCardsBase = [
  { icon: Plane, label: 'Total Routes', change: '+8.35%', color: 'bg-blue-600' },
  { icon: MapPin, label: 'Active Routes', change: '+7.25%', color: 'bg-green-500' },
  { icon: Building2, label: 'Airlines', change: '+4.15%', color: 'bg-orange-500' },
  { icon: Calendar, label: 'Total Bookings (Today)', change: '+12.45%', color: 'bg-purple-600' },
  { icon: IndianRupee, label: 'Total Revenue (Today)', change: '+18.35%', color: 'bg-cyan-600' },
  { icon: XCircle, label: 'Cancelled Bookings', change: '-5.25%', color: 'bg-red-500', negative: true },
]

const initialFlights = [
  { id: 1, route: 'DEL → BOM', cities: 'Delhi → Mumbai', airline: 'IndiGo', code: '6E', trip: 'One Way', duration: '02h 15m', freq: 'Daily', base: 5250, tax: 1050, total: 6300, status: 'Active', type: 'Domestic' },
  { id: 2, route: 'BOM → DEL', cities: 'Mumbai → Delhi', airline: 'Air India', code: 'AI', trip: 'One Way', duration: '02h 20m', freq: 'Daily', base: 5750, tax: 1150, total: 6900, status: 'Active', type: 'Domestic' },
  { id: 3, route: 'DEL → BLR', cities: 'Delhi → Bangalore', airline: 'IndiGo', code: '6E', trip: 'One Way', duration: '02h 45m', freq: 'Daily', base: 4850, tax: 970, total: 5820, status: 'Active', type: 'Domestic' },
  { id: 4, route: 'BLR → DEL', cities: 'Bangalore → Delhi', airline: 'Vistara', code: 'UK', trip: 'One Way', duration: '02h 40m', freq: 'Daily', base: 5950, tax: 1190, total: 7140, status: 'Active', type: 'Domestic' },
  { id: 5, route: 'DEL → HYD', cities: 'Delhi → Hyderabad', airline: 'AirAsia', code: 'I5', trip: 'One Way', duration: '02h 00m', freq: 'Daily', base: 4250, tax: 850, total: 5100, status: 'Inactive', type: 'Domestic' },
  { id: 6, route: 'MAA → CCU', cities: 'Chennai → Kolkata', airline: 'IndiGo', code: '6E', trip: 'One Way', duration: '02h 30m', freq: 'Daily', base: 5150, tax: 1030, total: 6180, status: 'Active', type: 'Domestic' },
  { id: 7, route: 'COK → BOM', cities: 'Kochi → Mumbai', airline: 'SpiceJet', code: 'SG', trip: 'One Way', duration: '01h 50m', freq: 'Daily', base: 4450, tax: 890, total: 5340, status: 'Active', type: 'Domestic' },
  { id: 8, route: 'AMD → DEL', cities: 'Ahmedabad → Delhi', airline: 'Air India', code: 'AI', trip: 'One Way', duration: '01h 35m', freq: 'Daily', base: 4950, tax: 990, total: 5940, status: 'Active', type: 'Domestic' },
  { id: 9, route: 'DEL → GOI', cities: 'Delhi → Goa', airline: 'Akasa Air', code: 'QP', trip: 'One Way', duration: '02h 10m', freq: 'Daily', base: 4650, tax: 930, total: 5580, status: 'Active', type: 'Domestic' },
  { id: 10, route: 'JAI → BOM', cities: 'Jaipur → Mumbai', airline: 'IndiGo', code: '6E', trip: 'One Way', duration: '01h 40m', freq: 'Daily', base: 4250, tax: 850, total: 5100, status: 'Active', type: 'Domestic' },
  { id: 11, route: 'DEL → DXB', cities: 'Delhi → Dubai', airline: 'Emirates', code: 'EK', trip: 'One Way', duration: '03h 30m', freq: 'Daily', base: 15250, tax: 2050, total: 17300, status: 'Active', type: 'International' },
]

const tabs = ['All Routes', 'Domestic', 'International', 'Active Routes', 'Inactive Routes']
const ROWS_PER_PAGE = 5

const emptyForm = {
  route: '', cities: '', airline: '', code: '', trip: 'One Way',
  duration: '', freq: 'Daily', base: '', tax: '', status: 'Active', type: 'Domestic'
}

// Custom Select Component for Screen-Bounds Safety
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
        className="w-full flex items-center justify-between mt-1 border rounded-lg px-2.5 py-1.5 text-xs text-gray-700 bg-white hover:bg-gray-50 focus:border-blue-500 outline-none transition"
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown size={14} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-100 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto py-1 text-xs">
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

function AllFlights() {
  const [flights, setFlights] = useState(initialFlights)
  const [activeTab, setActiveTab] = useState('All Routes')
  const [filters, setFilters] = useState({ from: '', to: '', airline: '', status: '', trip: '' })
  const [appliedFilters, setAppliedFilters] = useState({ from: '', to: '', airline: '', status: '', trip: '' })
  const [selectedRows, setSelectedRows] = useState([])
  const [currentPage, setCurrentPage] = useState(1)

  const [modalMode, setModalMode] = useState(null)
  const [activeFlight, setActiveFlight] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredFlights = flights.filter((f) => {
    if (activeTab === 'Domestic' && f.type !== 'Domestic') return false
    if (activeTab === 'International' && f.type !== 'International') return false
    if (activeTab === 'Active Routes' && f.status !== 'Active') return false
    if (activeTab === 'Inactive Routes' && f.status !== 'Inactive') return false

    if (appliedFilters.from && !f.cities.toLowerCase().includes(appliedFilters.from.toLowerCase())) return false
    if (appliedFilters.to && !f.cities.toLowerCase().includes(appliedFilters.to.toLowerCase())) return false
    if (appliedFilters.airline && f.airline !== appliedFilters.airline) return false
    if (appliedFilters.status && f.status !== appliedFilters.status) return false
    if (appliedFilters.trip && f.trip !== appliedFilters.trip) return false

    return true
  })

  const totalPages = Math.max(1, Math.ceil(filteredFlights.length / ROWS_PER_PAGE))
  const paginatedFlights = filteredFlights.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  )

  const uniqueAirlines = [...new Set(flights.map((f) => f.airline))]

  const totalRoutes = flights.length
  const activeRoutes = flights.filter((f) => f.status === 'Active').length
  const airlinesCount = uniqueAirlines.length
  const cancelledCount = flights.filter((f) => f.status === 'Inactive').length

  const statCards = [
    { ...statCardsBase[0], value: totalRoutes.toLocaleString() },
    { ...statCardsBase[1], value: activeRoutes.toLocaleString() },
    { ...statCardsBase[2], value: airlinesCount.toString() },
    { ...statCardsBase[3], value: '1,245' },
    { ...statCardsBase[4], value: '₹ 45,78,900' },
    { ...statCardsBase[5], value: cancelledCount.toString() },
  ]

  const handleSearch = () => {
    setAppliedFilters(filters)
    setCurrentPage(1)
  }

  const handleReset = () => {
    setFilters({ from: '', to: '', airline: '', status: '', trip: '' })
    setAppliedFilters({ from: '', to: '', airline: '', status: '', trip: '' })
    setCurrentPage(1)
  }

  const toggleSelectRow = (id) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedRows.length === paginatedFlights.length) {
      setSelectedRows([])
    } else {
      setSelectedRows(paginatedFlights.map((f) => f.id))
    }
  }

  const openView = (flight) => {
    setActiveFlight(flight)
    setModalMode('view')
  }

  const openEdit = (flight) => {
    setActiveFlight(flight)
    setFormData({
      route: flight.route, cities: flight.cities, airline: flight.airline, code: flight.code,
      trip: flight.trip, duration: flight.duration, freq: flight.freq,
      base: flight.base, tax: flight.tax, status: flight.status, type: flight.type
    })
    setModalMode('edit')
  }

  const openAdd = () => {
    setFormData(emptyForm)
    setModalMode('add')
  }

  const closeModal = () => {
    setModalMode(null)
    setActiveFlight(null)
    setFormData(emptyForm)
  }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    const base = Number(formData.base) || 0
    const tax = Number(formData.tax) || 0
    const total = base + tax

    if (modalMode === 'add') {
      const newFlight = {
        id: Date.now(),
        ...formData,
        base, tax, total,
      }
      setFlights((prev) => [newFlight, ...prev])
    } else if (modalMode === 'edit' && activeFlight) {
      setFlights((prev) =>
        prev.map((f) =>
          f.id === activeFlight.id ? { ...f, ...formData, base, tax, total } : f
        )
      )
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)

  const handleDelete = () => {
    setFlights((prev) => prev.filter((f) => f.id !== deleteConfirmId))
    setSelectedRows((prev) => prev.filter((r) => r !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const handleExport = () => {
    const headers = ['Route', 'Airline', 'Trip Type', 'Duration', 'Base Price', 'Tax', 'Total', 'Status']
    const rows = filteredFlights.map((f) => [f.route, f.airline, f.trip, f.duration, f.base, f.tax, f.total, f.status])
    const csvContent = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'flights_export.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Flights Management</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
        >
          <Plus size={16} /> Add Flight Route
        </button>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <div>
            <label className="text-[11px] text-gray-500">From City</label>
            <input
              type="text"
              placeholder="e.g. Delhi"
              value={filters.from}
              onChange={(e) => setFilters({ ...filters, from: e.target.value })}
              className="w-full mt-1 border rounded-lg px-2.5 py-1.5 text-xs text-gray-600 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-[11px] text-gray-500">To City</label>
            <input
              type="text"
              placeholder="e.g. Mumbai"
              value={filters.to}
              onChange={(e) => setFilters({ ...filters, to: e.target.value })}
              className="w-full mt-1 border rounded-lg px-2.5 py-1.5 text-xs text-gray-600 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-[11px] text-gray-500">Airline</label>
            <CustomSelect
              options={uniqueAirlines}
              value={filters.airline}
              onChange={(val) => setFilters({ ...filters, airline: val })}
              placeholder="All Airlines"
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
          <div>
            <label className="text-[11px] text-gray-500">Trip Type</label>
            <CustomSelect
              options={['One Way', 'Round Trip']}
              value={filters.trip}
              onChange={(val) => setFilters({ ...filters, trip: val })}
              placeholder="All"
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
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={handleExport}
              className="flex items-center gap-1 border text-xs text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition"
            >
              <Download size={13} /> Export
            </button>
            <button className="flex items-center gap-1 border text-xs text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition">
              <Settings2 size={13} /> <span className="hidden sm:inline">Column Settings</span>
            </button>
          </div>
        </div>

        {selectedRows.length > 0 && (
          <div className="bg-blue-50 text-blue-700 text-xs px-3 py-2 rounded-lg mb-3 flex items-center justify-between">
            <span>{selectedRows.length} route(s) selected</span>
            <button
              onClick={() => {
                setFlights((prev) => prev.filter((f) => !selectedRows.includes(f.id)))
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
                    checked={paginatedFlights.length > 0 && selectedRows.length === paginatedFlights.length}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th className="pb-2 font-normal pr-3">Route</th>
                <th className="pb-2 font-normal pr-3">Airline</th>
                <th className="pb-2 font-normal pr-3">Trip Type</th>
                <th className="pb-2 font-normal pr-3">Duration</th>
                <th className="pb-2 font-normal pr-3">Frequency</th>
                <th className="pb-2 font-normal pr-3">Base Price (₹)</th>
                <th className="pb-2 font-normal pr-3">Tax (₹)</th>
                <th className="pb-2 font-normal pr-3">Total Price (₹)</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedFlights.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center text-gray-400 py-6">No routes found</td>
                </tr>
              )}
              {paginatedFlights.map((f) => (
                <tr key={f.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3">
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(f.id)}
                      onChange={() => toggleSelectRow(f.id)}
                    />
                  </td>
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-gray-800">{f.route}</p>
                    <p className="text-[10px] text-gray-400">{f.cities}</p>
                  </td>
                  <td className="py-2.5 pr-3">
                    <p className="text-gray-700">{f.airline}</p>
                    <p className="text-[10px] text-gray-400">{f.code}</p>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600">{f.trip}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{f.duration}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{f.freq}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{f.base}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{f.tax}</td>
                  <td className="py-2.5 pr-3 font-medium text-gray-800">{f.total}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                      f.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      {f.status}
                    </span>
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Eye size={14} className="hover:text-blue-600 cursor-pointer" onClick={() => openView(f)} />
                      <Pencil size={14} className="hover:text-green-600 cursor-pointer" onClick={() => openEdit(f)} />
                      <Trash2 size={14} className="hover:text-red-600 cursor-pointer" onClick={() => confirmDelete(f.id)} />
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
            Showing {filteredFlights.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ROWS_PER_PAGE, filteredFlights.length)} of {filteredFlights.length} entries
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronsLeft size={14} />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded ${
                  currentPage === page ? 'bg-blue-600 text-white' : 'border hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronRight size={14} />
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronsRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeFlight && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[90vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X size={18} />
            </button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Route Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Route" value={activeFlight.route} />
              <Row label="Cities" value={activeFlight.cities} />
              <Row label="Airline" value={`${activeFlight.airline} (${activeFlight.code})`} />
              <Row label="Trip Type" value={activeFlight.trip} />
              <Row label="Duration" value={activeFlight.duration} />
              <Row label="Frequency" value={activeFlight.freq} />
              <Row label="Base Price" value={`₹ ${activeFlight.base}`} />
              <Row label="Tax" value={`₹ ${activeFlight.tax}`} />
              <Row label="Total Price" value={`₹ ${activeFlight.total}`} />
              <Row label="Status" value={activeFlight.status} />
            </div>
            <button
              onClick={closeModal}
              className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[90vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X size={18} />
            </button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">
              {modalMode === 'add' ? 'Add New Flight Route' : 'Edit Flight Route'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <Field label="Route (e.g. DEL → BOM)" value={formData.route} onChange={(v) => handleFormChange('route', v)} />
              <Field label="Cities (e.g. Delhi → Mumbai)" value={formData.cities} onChange={(v) => handleFormChange('cities', v)} />
              <Field label="Airline" value={formData.airline} onChange={(v) => handleFormChange('airline', v)} />
              <Field label="Airline Code" value={formData.code} onChange={(v) => handleFormChange('code', v)} />
              <Field label="Duration (e.g. 02h 15m)" value={formData.duration} onChange={(v) => handleFormChange('duration', v)} />
              <Field label="Frequency" value={formData.freq} onChange={(v) => handleFormChange('freq', v)} />
              <Field label="Base Price (₹)" type="number" value={formData.base} onChange={(v) => handleFormChange('base', v)} />
              <Field label="Tax (₹)" type="number" value={formData.tax} onChange={(v) => handleFormChange('tax', v)} />

              <div>
                <label className="text-[11px] text-gray-500">Trip Type</label>
                <select
                  value={formData.trip}
                  onChange={(e) => handleFormChange('trip', e.target.value)}
                  className="w-full mt-1 border rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500 text-xs bg-white"
                >
                  <option value="One Way">One Way</option>
                  <option value="Round Trip">Round Trip</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-gray-500">Route Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => handleFormChange('type', e.target.value)}
                  className="w-full mt-1 border rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500 text-xs bg-white"
                >
                  <option value="Domestic">Domestic</option>
                  <option value="International">International</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-gray-500">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => handleFormChange('status', e.target.value)}
                  className="w-full mt-1 border rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500 text-xs bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 mt-5">
              <button
                onClick={handleSave}
                className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700"
              >
                {modalMode === 'add' ? 'Add Route' : 'Save Changes'}
              </button>
              <button
                onClick={closeModal}
                className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Route?</h3>
            <p className="text-xs sm:text-sm text-gray-500 mb-5">
              This action cannot be undone. Are you sure you want to delete this route? 
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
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
        className="w-full mt-1 border rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500 text-xs bg-white"
      />
    </div>
  )
}

export default AllFlights