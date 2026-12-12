import { useState, useRef, useEffect } from 'react'
import {
  Wifi, Zap, Snowflake, Tv, Coffee, Droplets, Music, Blinds,
  CheckCircle2, Sparkles, Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

// Local Fallback Dropdown Component (Screen Bounds Safe)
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

const iconOptions = {
  Wifi: Wifi, Zap: Zap, Snowflake: Snowflake, Tv: Tv,
  Coffee: Coffee, Droplets: Droplets, Music: Music, Blinds: Blinds,
}

const initialAmenities = [
  { id: 1, name: 'WiFi', icon: 'Wifi', category: 'Connectivity', busesUsing: 34, status: 'Active' },
  { id: 2, name: 'Charging Point', icon: 'Zap', category: 'Convenience', busesUsing: 42, status: 'Active' },
  { id: 3, name: 'Air Conditioning', icon: 'Snowflake', category: 'Comfort', busesUsing: 48, status: 'Active' },
  { id: 4, name: 'Entertainment (TV)', icon: 'Tv', category: 'Entertainment', busesUsing: 18, status: 'Active' },
  { id: 5, name: 'Refreshments', icon: 'Coffee', category: 'Food & Beverage', busesUsing: 12, status: 'Active' },
  { id: 6, name: 'Water Bottle', icon: 'Droplets', category: 'Food & Beverage', busesUsing: 30, status: 'Active' },
  { id: 7, name: 'Music System', icon: 'Music', category: 'Entertainment', busesUsing: 22, status: 'Inactive' },
  { id: 8, name: 'Curtains', icon: 'Blinds', category: 'Comfort', busesUsing: 15, status: 'Active' },
]

const categoryOptions = ['Connectivity', 'Convenience', 'Comfort', 'Entertainment', 'Food & Beverage']

const emptyForm = { name: '', icon: 'Sparkles', category: 'Comfort', status: 'Active' }

function Amenities() {
  const [amenities, setAmenities] = useState(initialAmenities)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeAmenity, setActiveAmenity] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredAmenities = amenities.filter((a) => {
    const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter ? a.category === categoryFilter : true
    return matchesSearch && matchesCategory
  })

  const totalAmenities = amenities.length
  const activeAmenities = amenities.filter((a) => a.status === 'Active').length
  const mostUsed = amenities.reduce((max, a) => (a.busesUsing > max.busesUsing ? a : max), amenities[0])

  const openView = (a) => { setActiveAmenity(a); setModalMode('view') }
  const openEdit = (a) => { setActiveAmenity(a); setFormData({ ...a }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveAmenity(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.name.trim()) return

    if (modalMode === 'add') {
      setAmenities((prev) => [{ id: Date.now(), busesUsing: 0, ...formData }, ...prev])
    } else if (modalMode === 'edit' && activeAmenity) {
      setAmenities((prev) => prev.map((a) => (a.id === activeAmenity.id ? { ...a, ...formData } : a)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setAmenities((prev) => prev.filter((a) => a.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setAmenities((prev) =>
      prev.map((a) => a.id === id ? { ...a, status: a.status === 'Active' ? 'Inactive' : 'Active' } : a)
    )
  }

  const categoryColors = {
    'Connectivity': 'bg-blue-50 text-blue-600',
    'Convenience': 'bg-orange-50 text-orange-600',
    'Comfort': 'bg-purple-50 text-purple-600',
    'Entertainment': 'bg-pink-50 text-pink-600',
    'Food & Beverage': 'bg-green-50 text-green-600',
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Amenities</h1>
         
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Amenity
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><Sparkles size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Amenities</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalAmenities}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Active</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeAmenities}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Zap size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Most Used</p>
          </div>
          <p className="font-bold text-gray-800 text-xs mt-1.5 truncate">{mostUsed?.name}</p>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="text-[11px] text-gray-500 font-medium">Search</label>
          <div className="flex items-center gap-2 border rounded-lg px-2.5 py-1.5 mt-1 focus-within:border-blue-500">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search amenity name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <CustomSelect
            label="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            placeholder="All Categories"
            options={[
              { value: '', label: 'All Categories' },
              ...categoryOptions.map((c) => ({ value: c, label: c })),
            ]}
          />
        </div>
      </div>

      {/* Amenity Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {filteredAmenities.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No amenities found</p>
        )}
        {filteredAmenities.map((a) => {
          const Icon = iconOptions[a.icon] || Sparkles
          return (
            <div key={a.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3 gap-1">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Icon size={18} />
                </div>
                <button
                  onClick={() => toggleStatus(a.id)}
                  className={`px-2 py-0.5 rounded-full text-[9px] whitespace-nowrap cursor-pointer ${
                    a.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}
                >
                  {a.status}
                </button>
              </div>

              <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{a.name}</p>
              <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] ${categoryColors[a.category] || 'bg-gray-50 text-gray-600'}`}>
                {a.category}
              </span>

              <p className="text-[10px] sm:text-[11px] text-gray-400 mt-2">Used in {a.busesUsing} buses</p>

              <div className="flex items-center justify-end gap-1 mt-3 pt-2 border-t border-gray-50 text-gray-500">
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
          )
        })}
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeAmenity && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                {(() => {
                  const Icon = iconOptions[activeAmenity.icon] || Sparkles
                  return <Icon size={22} />
                })()}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-gray-800 text-sm sm:text-base truncate">{activeAmenity.name}</h3>
                <p className="text-xs text-gray-400 truncate">{activeAmenity.category}</p>
              </div>
            </div>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Category" value={activeAmenity.category} />
              <Row label="Buses Using" value={activeAmenity.busesUsing} />
              <Row label="Status" value={activeAmenity.status} />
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
              {modalMode === 'add' ? 'Add New Amenity' : 'Edit Amenity'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2">
                <Field label="Amenity Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              </div>
              <CustomSelect
                label="Category"
                value={formData.category}
                onChange={(v) => handleFormChange('category', v)}
                options={categoryOptions.map((c) => ({ value: c, label: c }))}
              />
              <CustomSelect
                label="Status"
                value={formData.status}
                onChange={(v) => handleFormChange('status', v)}
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                ]}
              />
              <div className="sm:col-span-2">
                <label className="text-[11px] text-gray-500 font-medium">Icon</label>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {Object.entries(iconOptions).map(([key, Icon]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleFormChange('icon', key)}
                      className={`p-2 rounded-lg border transition ${
                        formData.icon === key
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      <Icon size={16} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Add Amenity' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Amenity?</h3>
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

export default Amenities