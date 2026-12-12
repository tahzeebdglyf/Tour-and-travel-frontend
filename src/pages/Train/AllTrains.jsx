import { useState, useRef, useEffect } from 'react'
import {
  Train, MapPin, Users, IndianRupee, XCircle,
  Search, Eye, Pencil, Trash2, Plus, X,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, ChevronDown
} from 'lucide-react'

const statCardsBase = [
  { icon: Train, label: 'Total Trains', change: '+7.20%', color: 'bg-blue-600' },
  { icon: MapPin, label: 'Active Routes', change: '+5.10%', color: 'bg-green-500' },
  { icon: Users, label: 'Total Bookings (Today)', change: '+11.35%', color: 'bg-purple-600' },
  { icon: IndianRupee, label: 'Total Revenue (Today)', change: '+15.24%', color: 'bg-orange-500' },
  { icon: XCircle, label: 'Cancelled Bookings', change: '-3.80%', color: 'bg-red-500', negative: true },
]

const initialTrains = [
  { id: 1, trainNo: '12951', name: 'Mumbai Rajdhani', route: 'NDLS → BCT', fromCity: 'Delhi', toCity: 'Mumbai', classes: ['1A', '2A', '3A'], duration: '15h 50m', baseFare: 1850, status: 'Active' },
  { id: 2, trainNo: '12301', name: 'Howrah Rajdhani', route: 'NDLS → HWH', fromCity: 'Delhi', toCity: 'Kolkata', classes: ['1A', '2A', '3A'], duration: '17h 05m', baseFare: 1950, status: 'Active' },
  { id: 3, name: '12009', name: 'Shatabdi Express', route: 'NDLS → LKO', fromCity: 'Delhi', toCity: 'Lucknow', classes: ['CC', 'EC'], duration: '6h 30m', baseFare: 950, status: 'Active' },
  { id: 4, name: '12622', name: 'Tamil Nadu Express', route: 'NDLS → MAS', fromCity: 'Delhi', toCity: 'Chennai', classes: ['2A', '3A', 'SL'], duration: '33h 15m', baseFare: 1450, status: 'Active' },
  { id: 5, name: '12002', name: 'Bhopal Shatabdi', route: 'NDLS → BPL', fromCity: 'Delhi', toCity: 'Bhopal', classes: ['CC', 'EC'], duration: '7h 45m', baseFare: 1050, status: 'Active' },
  { id: 6, name: '12615', name: 'Grand Trunk Express', route: 'NDLS → MAS', fromCity: 'Delhi', toCity: 'Chennai', classes: ['2A', '3A', 'SL'], duration: '35h 00m', baseFare: 1350, status: 'Inactive' },
  { id: 7, name: '12423', name: 'Dibrugarh Rajdhani', route: 'NDLS → DBRG', fromCity: 'Delhi', toCity: 'Dibrugarh', classes: ['1A', '2A', '3A'], duration: '35h 40m', baseFare: 2450, status: 'Active' },
  { id: 8, name: '12904', name: 'Golden Temple Mail', route: 'BCT → ASR', fromCity: 'Mumbai', toCity: 'Amritsar', classes: ['2A', '3A', 'SL'], duration: '30h 25m', baseFare: 1250, status: 'Active' },
  { id: 9, name: '12649', name: 'Karnataka Sampark Kranti', route: 'NDLS → SBC', fromCity: 'Delhi', toCity: 'Bangalore', classes: ['2A', '3A', 'SL'], duration: '35h 30m', baseFare: 1650, status: 'Active' },
  { id: 10, name: '22691', name: 'Rajdhani Express', route: 'NDLS → SBC', fromCity: 'Delhi', toCity: 'Bangalore', classes: ['1A', '2A', '3A'], duration: '34h 10m', baseFare: 2250, status: 'Active' },
]

const classOptions = ['1A', '2A', '3A', 'SL', 'CC', 'EC']
const tabs = ['All Trains', 'Active Routes', 'Inactive Routes']
const ROWS_PER_PAGE = 5

const emptyForm = {
  trainNo: '', name: '', fromCity: '', toCity: '', classes: [], duration: '', baseFare: '', status: 'Active'
}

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

function AllTrains() {
  const [trains, setTrains] = useState(initialTrains)
  const [activeTab, setActiveTab] = useState('All Trains')
  const [filters, setFilters] = useState({ from: '', to: '', status: '' })
  const [appliedFilters, setAppliedFilters] = useState({ from: '', to: '', status: '' })
  const [selectedRows, setSelectedRows] = useState([])
  const [currentPage, setCurrentPage] = useState(1)

  const [modalMode, setModalMode] = useState(null)
  const [activeTrain, setActiveTrain] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredTrains = trains.filter((t) => {
    if (activeTab === 'Active Routes' && t.status !== 'Active') return false
    if (activeTab === 'Inactive Routes' && t.status !== 'Inactive') return false

    if (appliedFilters.from && !t.fromCity.toLowerCase().includes(appliedFilters.from.toLowerCase())) return false
    if (appliedFilters.to && !t.toCity.toLowerCase().includes(appliedFilters.to.toLowerCase())) return false
    if (appliedFilters.status && t.status !== appliedFilters.status) return false

    return true
  })

  const totalPages = Math.max(1, Math.ceil(filteredTrains.length / ROWS_PER_PAGE))
  const paginatedTrains = filteredTrains.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  )

  const totalTrains = trains.length
  const activeRoutes = trains.filter((t) => t.status === 'Active').length
  const cancelledCount = trains.filter((t) => t.status === 'Inactive').length

  const statCards = [
    { ...statCardsBase[0], value: totalTrains.toLocaleString() },
    { ...statCardsBase[1], value: activeRoutes.toLocaleString() },
    { ...statCardsBase[2], value: '3,845' },
    { ...statCardsBase[3], value: '₹ 24,78,900' },
    { ...statCardsBase[4], value: cancelledCount.toString() },
  ]

  const handleSearch = () => {
    setAppliedFilters(filters)
    setCurrentPage(1)
  }

  const handleReset = () => {
    setFilters({ from: '', to: '', status: '' })
    setAppliedFilters({ from: '', to: '', status: '' })
    setCurrentPage(1)
  }

  const toggleSelectRow = (id) => {
    setSelectedRows((prev) => prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id])
  }

  const toggleSelectAll = () => {
    if (selectedRows.length === paginatedTrains.length) {
      setSelectedRows([])
    } else {
      setSelectedRows(paginatedTrains.map((t) => t.id))
    }
  }

  const openView = (t) => { setActiveTrain(t); setModalMode('view') }
  const openEdit = (t) => {
    setActiveTrain(t)
    setFormData({ ...t })
    setModalMode('edit')
  }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveTrain(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const toggleClass = (cls) => {
    setFormData((prev) => ({
      ...prev,
      classes: prev.classes.includes(cls)
        ? prev.classes.filter((c) => c !== cls)
        : [...prev.classes, cls]
    }))
  }

  const handleSave = () => {
    if (!formData.trainNo.trim() || !formData.name.trim()) return

    const payload = {
      ...formData,
      route: `${formData.fromCity.slice(0, 4).toUpperCase()} → ${formData.toCity.slice(0, 4).toUpperCase()}`,
      baseFare: Number(formData.baseFare) || 0,
    }

    if (modalMode === 'add') {
      setTrains((prev) => [{ id: Date.now(), ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeTrain) {
      setTrains((prev) => prev.map((t) => (t.id === activeTrain.id ? { ...t, ...payload } : t)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setTrains((prev) => prev.filter((t) => t.id !== deleteConfirmId))
    setSelectedRows((prev) => prev.filter((r) => r !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const handleExport = () => {
    const headers = ['Train No', 'Name', 'Route', 'Classes', 'Duration', 'Base Fare', 'Status']
    const rows = filteredTrains.map((t) => [t.trainNo, t.name, t.route, t.classes.join('/'), t.duration, t.baseFare, t.status])
    const csvContent = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'trains_export.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Train Management</h1>
         
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add New Train
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
        {statCards.map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className={`${stat.color} text-white p-1.5 rounded-md flex-shrink-0`}>
                  <Icon size={13} />
                </div>
                <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">{stat.label}</p>
              </div>
              <p className="font-bold text-gray-800 text-sm mt-1.5">{stat.value}</p>
              <p className={`text-[9px] sm:text-[10px] mt-0.5 ${stat.negative ? 'text-red-500' : 'text-green-500'}`}>
                {stat.change} <span className="text-gray-400 hidden sm:inline">vs last month</span>
              </p>
            </div>
          )
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] text-gray-500 font-medium">From City</label>
            <input
              type="text"
              placeholder="e.g. Delhi"
              value={filters.from}
              onChange={(e) => setFilters({ ...filters, from: e.target.value })}
              className="w-full mt-1 border rounded-lg px-2.5 py-2 text-xs sm:text-sm text-gray-600 outline-none focus:border-blue-500 bg-white"
            />
          </div>
          <div>
            <label className="text-[11px] text-gray-500 font-medium">To City</label>
            <input
              type="text"
              placeholder="e.g. Mumbai"
              value={filters.to}
              onChange={(e) => setFilters({ ...filters, to: e.target.value })}
              className="w-full mt-1 border rounded-lg px-2.5 py-2 text-xs sm:text-sm text-gray-600 outline-none focus:border-blue-500 bg-white"
            />
          </div>
          <div>
            <CustomSelect
              label="Status"
              value={filters.status}
              onChange={(val) => setFilters({ ...filters, status: val })}
              placeholder="All Status"
              options={[
                { value: '', label: 'All Status' },
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' },
              ]}
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row justify-end gap-2 mt-3">
          <button
            onClick={handleSearch}
            className="bg-blue-600 text-white text-xs px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-1 font-medium"
          >
            <Search size={13} /> Search
          </button>
          <button
            onClick={handleReset}
            className="border text-gray-600 text-xs px-4 py-2 rounded-lg hover:bg-gray-50 transition"
          >
            Reset
          </button>
        </div>
      </div>

      {/* MOBILE: Card list */}
      <div className="sm:hidden space-y-3">
        <div className="flex items-center gap-4 text-xs overflow-x-auto scrollbar-hide pb-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setCurrentPage(1) }}
              className={`pb-1.5 border-b-2 whitespace-nowrap transition ${
                activeTab === tab
                  ? 'border-blue-600 text-blue-600 font-medium'
                  : 'border-transparent text-gray-500'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {paginatedTrains.length === 0 && (
          <p className="text-center text-gray-400 py-6 text-xs sm:text-sm">No trains found</p>
        )}
        {paginatedTrains.map((t) => (
          <div key={t.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5">
            <div className="flex items-start justify-between mb-2">
              <div className="min-w-0 pr-2">
                <p className="font-semibold text-gray-800 text-sm truncate">{t.name}</p>
                <p className="text-[11px] text-gray-400">#{t.trainNo} · {t.route}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap ${
                t.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
              }`}>
                {t.status}
              </span>
            </div>
            <div className="flex flex-wrap gap-1 mb-2">
              {t.classes.map((c) => (
                <span key={c} className="bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded text-[10px]">{c}</span>
              ))}
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span>{t.duration}</span>
              <span className="font-semibold text-gray-800">₹ {t.baseFare}</span>
            </div>
            <div className="flex justify-end gap-1 mt-3 pt-2 border-t border-gray-50 text-gray-500">
              <button onClick={() => openView(t)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                <Eye size={15} />
              </button>
              <button onClick={() => openEdit(t)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                <Pencil size={15} />
              </button>
              <button onClick={() => confirmDelete(t.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP: Table */}
      <div className="hidden sm:block bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-4 text-xs">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setCurrentPage(1) }}
                className={`pb-1.5 border-b-2 transition ${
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
            className="flex items-center gap-1 border text-xs text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition"
          >
            <Download size={13} /> Export
          </button>
        </div>

        {selectedRows.length > 0 && (
          <div className="bg-blue-50 text-blue-700 text-xs px-3 py-2 rounded-lg mb-3 flex items-center justify-between">
            <span>{selectedRows.length} train(s) selected</span>
            <button
              onClick={() => {
                setTrains((prev) => prev.filter((t) => !selectedRows.includes(t.id)))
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
                    checked={paginatedTrains.length > 0 && selectedRows.length === paginatedTrains.length}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th className="pb-2 font-normal pr-3">Train</th>
                <th className="pb-2 font-normal pr-3">Route</th>
                <th className="pb-2 font-normal pr-3">Classes</th>
                <th className="pb-2 font-normal pr-3">Duration</th>
                <th className="pb-2 font-normal pr-3">Base Fare (₹)</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedTrains.length === 0 && (
                <tr><td colSpan={8} className="text-center text-gray-400 py-6">No trains found</td></tr>
              )}
              {paginatedTrains.map((t) => (
                <tr key={t.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3">
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(t.id)}
                      onChange={() => toggleSelectRow(t.id)}
                    />
                  </td>
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-gray-800">{t.name}</p>
                    <p className="text-[10px] text-gray-400">#{t.trainNo}</p>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{t.route}</td>
                  <td className="py-2.5 pr-3">
                    <div className="flex flex-wrap gap-1">
                      {t.classes.map((c) => (
                        <span key={c} className="bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded text-[10px]">{c}</span>
                      ))}
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{t.duration}</td>
                  <td className="py-2.5 pr-3 font-medium text-gray-800">{t.baseFare}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                      t.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-1 text-gray-500">
                      <button onClick={() => openView(t)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                        <Eye size={15} />
                      </button>
                      <button onClick={() => openEdit(t)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => confirmDelete(t.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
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
            Showing {filteredTrains.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ROWS_PER_PAGE, filteredTrains.length)} of {filteredTrains.length} entries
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
      {modalMode === 'view' && activeTrain && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Train Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Train No." value={activeTrain.trainNo} />
              <Row label="Name" value={activeTrain.name} />
              <Row label="Route" value={activeTrain.route} />
              <Row label="Classes" value={activeTrain.classes.join(', ')} />
              <Row label="Duration" value={activeTrain.duration} />
              <Row label="Base Fare" value={`₹ ${activeTrain.baseFare}`} />
              <Row label="Status" value={activeTrain.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200 font-medium">Close</button>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">
              {modalMode === 'add' ? 'Add New Train' : 'Edit Train'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <Field label="Train No. *" value={formData.trainNo} onChange={(v) => handleFormChange('trainNo', v)} />
              <Field label="Train Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              <Field label="From City" value={formData.fromCity} onChange={(v) => handleFormChange('fromCity', v)} />
              <Field label="To City" value={formData.toCity} onChange={(v) => handleFormChange('toCity', v)} />
              <Field label="Duration (e.g. 15h 50m)" value={formData.duration} onChange={(v) => handleFormChange('duration', v)} />
              <Field label="Base Fare (₹)" type="number" value={formData.baseFare} onChange={(v) => handleFormChange('baseFare', v)} />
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

            <div className="mt-3">
              <label className="text-[11px] text-gray-500 font-medium">Available Classes</label>
              <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-1.5">
                {classOptions.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => toggleClass(cls)}
                    className={`px-2.5 py-1 rounded-lg text-xs border transition ${
                      formData.classes.includes(cls)
                        ? 'bg-blue-600 text-white border-blue-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Add Train' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Train?</h3>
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

export default AllTrains