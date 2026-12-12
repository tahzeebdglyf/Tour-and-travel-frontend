import { useState, useRef, useEffect } from 'react'
import {
  Building2, CheckCircle2, XCircle, Plane, Search,
  Eye, Pencil, Trash2, Plus, X, Star, ChevronDown
} from 'lucide-react'

const initialAirlines = [
  { id: 1, name: 'IndiGo', code: '6E', country: 'India', type: 'Domestic', fleet: 320, rating: 4.2, status: 'Active' },
  { id: 2, name: 'Air India', code: 'AI', country: 'India', type: 'Domestic & International', fleet: 210, rating: 3.9, status: 'Active' },
  { id: 3, name: 'Vistara', code: 'UK', country: 'India', type: 'Domestic & International', fleet: 70, rating: 4.4, status: 'Active' },
  { id: 4, name: 'SpiceJet', code: 'SG', country: 'India', type: 'Domestic', fleet: 95, rating: 3.7, status: 'Active' },
  { id: 5, name: 'AirAsia India', code: 'I5', country: 'India', type: 'Domestic', fleet: 30, rating: 3.8, status: 'Inactive' },
  { id: 6, name: 'Akasa Air', code: 'QP', country: 'India', type: 'Domestic', fleet: 24, rating: 4.0, status: 'Active' },
  { id: 7, name: 'Emirates', code: 'EK', country: 'UAE', type: 'International', fleet: 260, rating: 4.6, status: 'Active' },
  { id: 8, name: 'Qatar Airways', code: 'QR', country: 'Qatar', type: 'International', fleet: 230, rating: 4.7, status: 'Active' },
]

const emptyForm = {
  name: '', code: '', country: '', type: 'Domestic', fleet: '', rating: '', status: 'Active'
}

// Custom Select Component for Screen-Bounds Overflow Fix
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
        <ChevronDown size={14} className={`text-gray-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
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

function Airlines() {
  const [airlines, setAirlines] = useState(initialAirlines)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeAirline, setActiveAirline] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredAirlines = airlines.filter((a) => {
    const matchesSearch =
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? a.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalAirlines = airlines.length
  const activeAirlinesCount = airlines.filter((a) => a.status === 'Active').length
  const totalFleet = airlines.reduce((sum, a) => sum + Number(a.fleet), 0)
  const avgRating = airlines.length > 0 ? (airlines.reduce((sum, a) => sum + Number(a.rating), 0) / airlines.length).toFixed(1) : '0.0'

  const openView = (airline) => {
    setActiveAirline(airline)
    setModalMode('view')
  }

  const openEdit = (airline) => {
    setActiveAirline(airline)
    setFormData({ ...airline })
    setModalMode('edit')
  }

  const openAdd = () => {
    setFormData(emptyForm)
    setModalMode('add')
  }

  const closeModal = () => {
    setModalMode(null)
    setActiveAirline(null)
    setFormData(emptyForm)
  }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.name.trim() || !formData.code.trim()) return

    if (modalMode === 'add') {
      const newAirline = {
        id: Date.now(),
        ...formData,
        fleet: Number(formData.fleet) || 0,
        rating: Number(formData.rating) || 0,
      }
      setAirlines((prev) => [newAirline, ...prev])
    } else if (modalMode === 'edit' && activeAirline) {
      setAirlines((prev) =>
        prev.map((a) =>
          a.id === activeAirline.id
            ? { ...a, ...formData, fleet: Number(formData.fleet) || 0, rating: Number(formData.rating) || 0 }
            : a
        )
      )
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)

  const handleDelete = () => {
    setAirlines((prev) => prev.filter((a) => a.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setAirlines((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: a.status === 'Active' ? 'Inactive' : 'Active' } : a
      )
    )
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Airlines</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
        >
          <Plus size={16} /> Add Airline
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0">
              <Building2 size={14} />
            </div>
            <p className="text-[11px] text-gray-500 truncate">Total Airlines</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalAirlines}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0">
              <CheckCircle2 size={14} />
            </div>
            <p className="text-[11px] text-gray-500 truncate">Active Airlines</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeAirlinesCount}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0">
              <Plane size={14} />
            </div>
            <p className="text-[11px] text-gray-500 truncate">Total Fleet Size</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalFleet}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shrink-0">
              <Star size={14} />
            </div>
            <p className="text-[11px] text-gray-500 truncate">Avg Rating</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{avgRating} / 5</p>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="text-[11px] text-gray-500">Search Airline</label>
          <div className="flex items-center gap-2 border rounded-lg px-2.5 py-1.5 mt-1 focus-within:border-blue-500">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search by name or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <label className="text-[11px] text-gray-500">Status</label>
          <CustomSelect
            options={['Active', 'Inactive']}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            placeholder="All Status"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs min-w-[640px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">Airline</th>
                <th className="pb-2 font-normal pr-3">Code</th>
                <th className="pb-2 font-normal pr-3">Country</th>
                <th className="pb-2 font-normal pr-3">Type</th>
                <th className="pb-2 font-normal pr-3">Fleet Size</th>
                <th className="pb-2 font-normal pr-3">Rating</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredAirlines.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-gray-400 py-6">No airlines found</td>
                </tr>
              )}
              {filteredAirlines.map((a) => (
                <tr key={a.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-semibold text-gray-800">{a.name}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{a.code}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{a.country}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{a.type}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{a.fleet} aircraft</td>
                  <td className="py-2.5 pr-3">
                    <span className="flex items-center gap-1 text-gray-700">
                      <Star size={12} className="text-yellow-400 fill-yellow-400 shrink-0" /> {a.rating}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3">
                    <button
                      onClick={() => toggleStatus(a.id)}
                      className={`px-2 py-0.5 rounded-full text-[10px] cursor-pointer ${
                        a.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {a.status}
                    </button>
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Eye size={14} className="hover:text-blue-600 cursor-pointer" onClick={() => openView(a)} />
                      <Pencil size={14} className="hover:text-green-600 cursor-pointer" onClick={() => openEdit(a)} />
                      <Trash2 size={14} className="hover:text-red-600 cursor-pointer" onClick={() => confirmDelete(a.id)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 mt-4">
          Showing {filteredAirlines.length} of {airlines.length} airlines
        </p>
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeAirline && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[90vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X size={18} />
            </button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Airline Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Name" value={activeAirline.name} />
              <Row label="Code" value={activeAirline.code} />
              <Row label="Country" value={activeAirline.country} />
              <Row label="Type" value={activeAirline.type} />
              <Row label="Fleet Size" value={`${activeAirline.fleet} aircraft`} />
              <Row label="Rating" value={`${activeAirline.rating} / 5`} />
              <Row label="Status" value={activeAirline.status} />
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
              {modalMode === 'add' ? 'Add New Airline' : 'Edit Airline'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <Field label="Airline Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              <Field label="Airline Code *" value={formData.code} onChange={(v) => handleFormChange('code', v)} />
              <Field label="Country" value={formData.country} onChange={(v) => handleFormChange('country', v)} />
              <div>
                <label className="text-[11px] text-gray-500">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => handleFormChange('type', e.target.value)}
                  className="w-full mt-1 border rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500 text-xs bg-white"
                >
                  <option value="Domestic">Domestic</option>
                  <option value="International">International</option>
                  <option value="Domestic & International">Domestic & International</option>
                </select>
              </div>
              <Field label="Fleet Size" type="number" value={formData.fleet} onChange={(v) => handleFormChange('fleet', v)} />
              <Field label="Rating (out of 5)" type="number" value={formData.rating} onChange={(v) => handleFormChange('rating', v)} />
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
                {modalMode === 'add' ? 'Add Airline' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Airline?</h3>
            <p className="text-xs sm:text-sm text-gray-500 mb-5">
              This action cannot be undone. Kya tum ye airline delete karna chahte ho?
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

export default Airlines