import { useState, useRef, useEffect } from 'react'
import {
  Ship, CheckCircle2, Clock, XCircle, Search, Eye, Pencil, Trash2,
  Plus, X, ChevronDown, MapPin, Calendar, Moon
} from 'lucide-react'

const initialCruises = [
  { id: 1, code: 'CRZ-1001', name: 'Cordelia Empress', operator: 'Cordelia Cruises', from: 'Mumbai', to: 'Lakshadweep', departure: '2027-01-15', nights: 5, price: 45000, status: 'Active' },
  { id: 2, code: 'CRZ-1002', name: 'Goa Weekender', operator: 'Cordelia Cruises', from: 'Mumbai', to: 'Goa', departure: '2027-01-08', nights: 2, price: 18500, status: 'Active' },
  { id: 3, code: 'CRZ-1003', name: 'Costa Serena', operator: 'Costa Cruises', from: 'Singapore', to: 'Penang', departure: '2027-02-02', nights: 3, price: 32000, status: 'Sold Out' },
  { id: 4, code: 'CRZ-1004', name: 'Genting Dream', operator: 'Resorts World Cruises', from: 'Singapore', to: 'Phuket', departure: '2027-02-20', nights: 4, price: 52000, status: 'Active' },
  { id: 5, code: 'CRZ-1005', name: 'Island Hopper', operator: 'Cordelia Cruises', from: 'Chennai', to: 'Sri Lanka', departure: '2026-11-18', nights: 5, price: 39000, status: 'Cancelled' },
]

const statusOptions = ['Active', 'Sold Out', 'Cancelled']
const emptyForm = { name: '', operator: '', from: '', to: '', departure: '', nights: '', price: '', status: 'Active' }

const fields = [
  { key: 'name', label: 'Cruise Name *' },
  { key: 'operator', label: 'Operator *' },
  { key: 'from', label: 'Departure Port *' },
  { key: 'to', label: 'Destination *' },
  { key: 'departure', label: 'Departure Date *', type: 'date' },
  { key: 'nights', label: 'Nights *', type: 'number' },
  { key: 'price', label: 'Starting Price (₹) *', type: 'number' },
]

const statusBadge = (status) => ({
  'Active': 'bg-green-100 text-green-600',
  'Sold Out': 'bg-orange-100 text-orange-600',
  'Cancelled': 'bg-red-100 text-red-600',
}[status] || 'bg-gray-100 text-gray-500')

const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
const formatPrice = (p) => `₹${p.toLocaleString('en-IN')}`

// Reusable Dropdown
function CustomSelect({ options, value, onChange, placeholder = 'Select option', label }) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false)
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
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown size={14} className={`text-gray-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-[60] max-h-40 overflow-y-auto py-1 text-xs sm:text-sm">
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

function AllCruises() {
  const [cruises, setCruises] = useState(initialCruises)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [modalMode, setModalMode] = useState(null)
  const [formData, setFormData] = useState(null)
  const [error, setError] = useState('')
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const term = searchTerm.trim().toLowerCase()
  const filteredCruises = cruises.filter((c) => {
    const matchesSearch = [c.code, c.name, c.operator, c.from, c.to].some((v) => v.toLowerCase().includes(term))
    const matchesStatus = statusFilter === 'All Status' || c.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const countBy = (status) => cruises.filter((c) => c.status === status).length
  const statCards = [
    { icon: Ship, label: 'Total Cruises', value: cruises.length, color: 'bg-blue-600' },
    { icon: CheckCircle2, label: 'Active', value: countBy('Active'), color: 'bg-green-500' },
    { icon: Clock, label: 'Sold Out', value: countBy('Sold Out'), color: 'bg-orange-500' },
    { icon: XCircle, label: 'Cancelled', value: countBy('Cancelled'), color: 'bg-red-500' },
  ]

  const openModal = (mode, cruise) => { setFormData({ ...cruise }); setError(''); setModalMode(mode) }
  const closeModal = () => { setModalMode(null); setFormData(null); setError('') }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError('')
  }

  const handleSave = () => {
    if (fields.some(({ key }) => !String(formData[key]).trim())) return setError('Please fill all required fields')
    if (Number(formData.nights) <= 0 || Number(formData.price) <= 0) return setError('Nights and price must be greater than 0')

    const payload = { ...formData, nights: Number(formData.nights), price: Number(formData.price) }
    if (modalMode === 'add') {
      setCruises((prev) => {
        const lastCode = Math.max(1000, ...prev.map((c) => Number(c.code.split('-')[1])))
        return [{ ...payload, id: Date.now(), code: `CRZ-${lastCode + 1}` }, ...prev]
      })
    } else {
      setCruises((prev) => prev.map((c) => (c.id === payload.id ? payload : c)))
    }
    closeModal()
  }

  const handleDelete = () => {
    setCruises((prev) => prev.filter((c) => c.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">All Cruises</h1>
        <button
          onClick={() => openModal('add', emptyForm)}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add New Cruise
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className={`${stat.color} text-white p-1.5 rounded-md shrink-0`}><Icon size={13} /></div>
                <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">{stat.label}</p>
              </div>
              <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{stat.value}</p>
            </div>
          )
        })}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="text-[11px] text-gray-500 font-medium">Search</label>
          <div className="flex items-center gap-2 border rounded-lg px-2.5 py-2 mt-1 focus-within:border-blue-500 bg-white">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search cruise, operator or port..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs sm:text-sm w-full outline-none bg-transparent"
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <CustomSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={['All Status', ...statusOptions]} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
        {filteredCruises.length === 0 && <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No cruises found</p>}
        {filteredCruises.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="min-w-0">
                <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{c.name}</p>
                <p className="text-[11px] text-gray-400 truncate">{c.code} · {c.operator}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 ${statusBadge(c.status)}`}>{c.status}</span>
            </div>

            <div className="space-y-1.5 text-xs text-gray-600">
              <p className="flex items-center gap-1.5"><MapPin size={12} className="text-gray-400 shrink-0" /> {c.from} → {c.to}</p>
              <p className="flex items-center gap-1.5"><Calendar size={12} className="text-gray-400 shrink-0" /> {formatDate(c.departure)}</p>
              <p className="flex items-center gap-1.5"><Moon size={12} className="text-gray-400 shrink-0" /> {c.nights} Nights</p>
            </div>

            <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50">
              <p className="font-bold text-gray-800 text-sm">{formatPrice(c.price)}</p>
              <div className="flex gap-1 text-gray-500">
                <button onClick={() => openModal('view', c)} aria-label="View cruise" className="p-1 hover:bg-gray-100 rounded hover:text-blue-600"><Eye size={15} /></button>
                <button onClick={() => openModal('edit', c)} aria-label="Edit cruise" className="p-1 hover:bg-gray-100 rounded hover:text-green-600"><Pencil size={15} /></button>
                <button onClick={() => setDeleteConfirmId(c.id)} aria-label="Delete cruise" className="p-1 hover:bg-gray-100 rounded hover:text-red-600"><Trash2 size={15} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalMode && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">{modalMode === 'view' ? 'Cruise Details' : modalMode === 'add' ? 'Add New Cruise' : 'Edit Cruise'}</h3>

            {modalMode === 'view' ? (
              <div className="space-y-2 text-xs sm:text-sm">
                <Row label="Cruise ID" value={formData.code} />
                <Row label="Cruise Name" value={formData.name} />
                <Row label="Operator" value={formData.operator} />
                <Row label="Route" value={`${formData.from} → ${formData.to}`} />
                <Row label="Departure" value={formatDate(formData.departure)} />
                <Row label="Nights" value={formData.nights} />
                <Row label="Starting Price" value={formatPrice(formData.price)} />
                <Row label="Status" value={formData.status} />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {fields.map(({ key, label, type = 'text' }) => (
                  <div key={key}>
                    <label className="text-[11px] text-gray-500 font-medium">{label}</label>
                    <input
                      type={type}
                      value={formData[key]}
                      onChange={(e) => handleFormChange(key, e.target.value)}
                      className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 text-xs sm:text-sm bg-white"
                    />
                  </div>
                ))}
                <CustomSelect label="Status" value={formData.status} onChange={(v) => handleFormChange('status', v)} options={statusOptions} />
              </div>
            )}

            {error && <p className="text-red-500 text-[11px] mt-3">{error}</p>}
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              {modalMode !== 'view' && (
                <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">{modalMode === 'add' ? 'Add Cruise' : 'Save Changes'}</button>
              )}
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">{modalMode === 'view' ? 'Close' : 'Cancel'}</button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Cruise?</h3>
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

export default AllCruises