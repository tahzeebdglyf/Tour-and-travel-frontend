import { useState, useRef, useEffect } from 'react'
import {
  BedDouble, CheckCircle2, DoorOpen, Search, Pencil, Trash2,
  Plus, X, ChevronDown, Ship, Users
} from 'lucide-react'

const cruiseOptions = ['Cordelia Empress', 'Goa Weekender', 'Costa Serena', 'Genting Dream', 'Island Hopper']
const categoryOptions = ['Interior', 'Ocean View', 'Balcony', 'Suite']
const statusOptions = ['Active', 'Inactive']

const initialCabins = [
  { id: 1, cruise: 'Cordelia Empress', category: 'Interior', capacity: 2, totalCabins: 120, price: 45000, status: 'Active' },
  { id: 2, cruise: 'Cordelia Empress', category: 'Ocean View', capacity: 3, totalCabins: 80, price: 58000, status: 'Active' },
  { id: 3, cruise: 'Costa Serena', category: 'Balcony', capacity: 3, totalCabins: 60, price: 47000, status: 'Active' },
  { id: 4, cruise: 'Genting Dream', category: 'Suite', capacity: 4, totalCabins: 24, price: 110000, status: 'Inactive' },
]

const emptyForm = { cruise: '', category: 'Interior', capacity: '', totalCabins: '', price: '', status: 'Active' }

const numberFields = [
  { key: 'capacity', label: 'Guests per Cabin *' },
  { key: 'totalCabins', label: 'Total Cabins *' },
  { key: 'price', label: 'Price per Person (₹) *' },
]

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

function CabinTypes() {
  const [cabins, setCabins] = useState(initialCabins)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All Categories')
  const [modalMode, setModalMode] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [error, setError] = useState('')
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const term = searchTerm.trim().toLowerCase()
  const filteredCabins = cabins.filter((c) =>
    c.cruise.toLowerCase().includes(term) &&
    (categoryFilter === 'All Categories' || c.category === categoryFilter)
  )

  const statCards = [
    { icon: BedDouble, label: 'Cabin Types', value: cabins.length, color: 'bg-blue-600' },
    { icon: CheckCircle2, label: 'Active', value: cabins.filter((c) => c.status === 'Active').length, color: 'bg-green-500' },
    { icon: DoorOpen, label: 'Total Cabins', value: cabins.reduce((sum, c) => sum + c.totalCabins, 0), color: 'bg-orange-500' },
  ]

  const openModal = (mode, cabin) => { setFormData({ ...cabin }); setError(''); setModalMode(mode) }
  const closeModal = () => { setModalMode(null); setFormData(emptyForm); setError('') }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError('')
  }

  const handleSave = () => {
    if (!formData.cruise) return setError('Select a cruise')
    if (numberFields.some(({ key }) => Number(formData[key]) <= 0)) return setError('Guests, cabins and price must be greater than 0')

    const isDuplicate = cabins.some((c) => c.id !== formData.id && c.cruise === formData.cruise && c.category === formData.category)
    if (isDuplicate) return setError('This cabin type already exists for this cruise')

    const payload = { ...formData }
    numberFields.forEach(({ key }) => { payload[key] = Number(payload[key]) })

    if (modalMode === 'add') {
      setCabins((prev) => [{ ...payload, id: Date.now() }, ...prev])
    } else {
      setCabins((prev) => prev.map((c) => (c.id === payload.id ? payload : c)))
    }
    closeModal()
  }

  const handleDelete = () => {
    setCabins((prev) => prev.filter((c) => c.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">Cabin Types</h1>
        <button
          onClick={() => openModal('add', emptyForm)}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Cabin Type
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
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
              placeholder="Search by cruise name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs sm:text-sm w-full outline-none bg-transparent"
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <CustomSelect label="Category" value={categoryFilter} onChange={setCategoryFilter} options={['All Categories', ...categoryOptions]} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
        {filteredCabins.length === 0 && <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No cabin types found</p>}
        {filteredCabins.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition">
            <div className="flex items-center justify-between gap-2 mb-3">
              <p className="font-semibold text-gray-800 text-xs sm:text-sm flex items-center gap-2">
                <BedDouble size={16} className="text-blue-600 shrink-0" /> {c.category}
              </p>
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${c.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>{c.status}</span>
            </div>

            <div className="space-y-1.5 text-xs text-gray-600">
              <p className="flex items-center gap-1.5"><Ship size={12} className="text-gray-400 shrink-0" /> {c.cruise}</p>
              <p className="flex items-center gap-1.5"><Users size={12} className="text-gray-400 shrink-0" /> {c.capacity} Guests per cabin</p>
              <p className="flex items-center gap-1.5"><DoorOpen size={12} className="text-gray-400 shrink-0" /> {c.totalCabins} Cabins</p>
            </div>

            <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50">
              <p className="font-bold text-gray-800 text-sm">{formatPrice(c.price)} <span className="text-[10px] font-normal text-gray-400">/ person</span></p>
              <div className="flex gap-1 text-gray-500">
                <button onClick={() => openModal('edit', c)} aria-label="Edit cabin type" className="p-1 hover:bg-gray-100 rounded hover:text-green-600"><Pencil size={15} /></button>
                <button onClick={() => setDeleteConfirmId(c.id)} aria-label="Delete cabin type" className="p-1 hover:bg-gray-100 rounded hover:text-red-600"><Trash2 size={15} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalMode && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">{modalMode === 'add' ? 'Add Cabin Type' : 'Edit Cabin Type'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <CustomSelect label="Cruise *" value={formData.cruise} onChange={(v) => handleFormChange('cruise', v)} options={cruiseOptions} />
              <CustomSelect label="Category *" value={formData.category} onChange={(v) => handleFormChange('category', v)} options={categoryOptions} />
              {numberFields.map(({ key, label }) => (
                <div key={key}>
                  <label className="text-[11px] text-gray-500 font-medium">{label}</label>
                  <input
                    type="number"
                    min="1"
                    value={formData[key]}
                    onChange={(e) => handleFormChange(key, e.target.value)}
                    className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 text-xs sm:text-sm bg-white"
                  />
                </div>
              ))}
              <CustomSelect label="Status" value={formData.status} onChange={(v) => handleFormChange('status', v)} options={statusOptions} />
            </div>
            {error && <p className="text-red-500 text-[11px] mt-3">{error}</p>}
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">{modalMode === 'add' ? 'Add Cabin Type' : 'Save Changes'}</button>
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Cabin Type?</h3>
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

export default CabinTypes