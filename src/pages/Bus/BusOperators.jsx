import { useState, useRef, useEffect } from 'react'
import {
  Bus, CheckCircle2, Star, Phone, Mail,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const initialOperators = [
  { id: 1, name: 'RedLine Travels', contact: '+91 98765 43210', email: 'ops@redlinetravels.com', fleetSize: 45, routes: 12, rating: 4.2, status: 'Active' },
  { id: 2, name: 'Shivneri Express', contact: '+91 98123 45670', email: 'contact@shivneriexpress.com', fleetSize: 60, routes: 18, rating: 4.5, status: 'Active' },
  { id: 3, name: 'KPN Travels', contact: '+91 99887 65432', email: 'support@kpntravels.com', fleetSize: 80, routes: 25, rating: 4.6, status: 'Active' },
  { id: 4, name: 'Zingbus', contact: '+91 91234 56780', email: 'hello@zingbus.com', fleetSize: 35, routes: 10, rating: 4.0, status: 'Active' },
  { id: 5, name: 'Orange Travels', contact: '+91 90000 12345', email: 'info@orangetravels.com', fleetSize: 22, routes: 6, rating: 3.6, status: 'Inactive' },
  { id: 6, name: 'Patel Travels', contact: '+91 98700 11223', email: 'booking@pateltravels.com', fleetSize: 28, routes: 8, rating: 3.9, status: 'Active' },
]

const emptyForm = {
  name: '', contact: '', email: '', fleetSize: '', routes: '', rating: '', status: 'Active'
}

// 🟢 Reusable Dropdown (Screen Bounds Safe)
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

function BusOperators() {
  const [operators, setOperators] = useState(initialOperators)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeOperator, setActiveOperator] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredOperators = operators.filter((o) => {
    const matchesSearch =
      o.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? o.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalOperators = operators.length
  const activeOperators = operators.filter((o) => o.status === 'Active').length
  const totalFleet = operators.reduce((sum, o) => sum + Number(o.fleetSize), 0)
  const avgRating = operators.length > 0 ? (operators.reduce((sum, o) => sum + Number(o.rating), 0) / operators.length).toFixed(1) : '0.0'

  const openView = (o) => { setActiveOperator(o); setModalMode('view') }
  const openEdit = (o) => { setActiveOperator(o); setFormData({ ...o }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveOperator(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.name.trim() || !formData.contact.trim()) return

    const payload = {
      ...formData,
      fleetSize: Number(formData.fleetSize) || 0,
      routes: Number(formData.routes) || 0,
      rating: Number(formData.rating) || 0,
    }

    if (modalMode === 'add') {
      setOperators((prev) => [{ id: Date.now(), ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeOperator) {
      setOperators((prev) => prev.map((o) => (o.id === activeOperator.id ? { ...o, ...payload } : o)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setOperators((prev) => prev.filter((o) => o.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setOperators((prev) =>
      prev.map((o) => o.id === id ? { ...o, status: o.status === 'Active' ? 'Inactive' : 'Active' } : o)
    )
  }

  const operatorColors = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500', 'bg-teal-500', 'bg-indigo-500']
  const getOperatorColor = (name) => operatorColors[name.length % operatorColors.length]

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Bus Operators</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
        >
          <Plus size={16} /> Add Operator
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><Bus size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Total Operators</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalOperators}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Active Operators</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeOperators}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Bus size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Total Fleet Size</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalFleet}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shrink-0"><Star size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Avg Rating</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{avgRating} / 5</p>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="text-[11px] text-gray-500">Search</label>
          <div className="flex items-center gap-2 border rounded-lg px-2.5 py-1.5 mt-1 focus-within:border-blue-500">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search operator name or email..."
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

      {/* Operator Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
        {filteredOperators.length === 0 && (
          <p className="col-span-full text-center text-gray-400 text-xs sm:text-sm py-10">No operators found</p>
        )}
        {filteredOperators.map((o) => (
          <div key={o.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full ${getOperatorColor(o.name)} text-white flex items-center justify-center font-bold text-xs sm:text-sm shrink-0`}>
                  {o.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-xs sm:text-sm">{o.name}</p>
                  <span className="flex items-center gap-1 text-[10px] sm:text-[11px] text-gray-500">
                    <Star size={11} className="text-yellow-400 fill-yellow-400 shrink-0" /> {o.rating}
                  </span>
                </div>
              </div>
              <button
                onClick={() => toggleStatus(o.id)}
                className={`px-2 py-0.5 rounded-full text-[10px] cursor-pointer ${
                  o.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                }`}
              >
                {o.status}
              </button>
            </div>

            <div className="space-y-1.5 text-xs text-gray-600 mb-3">
              <p className="flex items-center gap-1.5 truncate"><Phone size={12} className="text-gray-400 shrink-0" /> {o.contact}</p>
              <p className="flex items-center gap-1.5 truncate"><Mail size={12} className="text-gray-400 shrink-0" /> {o.email}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center mb-3">
              <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                <p className="font-bold text-gray-800 text-xs sm:text-sm">{o.fleetSize}</p>
                <p className="text-[10px] text-gray-500">Buses</p>
              </div>
              <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                <p className="font-bold text-gray-800 text-xs sm:text-sm">{o.routes}</p>
                <p className="text-[10px] text-gray-500">Routes</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1 pt-2 border-t border-gray-50 text-gray-500">
              <button onClick={() => openView(o)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                <Eye size={15} />
              </button>
              <button onClick={() => openEdit(o)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                <Pencil size={15} />
              </button>
              <button onClick={() => confirmDelete(o.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeOperator && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Operator Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Name" value={activeOperator.name} />
              <Row label="Contact" value={activeOperator.contact} />
              <Row label="Email" value={activeOperator.email} />
              <Row label="Fleet Size" value={`${activeOperator.fleetSize} buses`} />
              <Row label="Active Routes" value={activeOperator.routes} />
              <Row label="Rating" value={`${activeOperator.rating} / 5`} />
              <Row label="Status" value={activeOperator.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Close</button>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">
              {modalMode === 'add' ? 'Add New Operator' : 'Edit Operator'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2">
                <Field label="Operator Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              </div>
              <Field label="Contact Number *" value={formData.contact} onChange={(v) => handleFormChange('contact', v)} />
              <Field label="Email" type="email" value={formData.email} onChange={(v) => handleFormChange('email', v)} />
              <Field label="Fleet Size" type="number" value={formData.fleetSize} onChange={(v) => handleFormChange('fleetSize', v)} />
              <Field label="Active Routes" type="number" value={formData.routes} onChange={(v) => handleFormChange('routes', v)} />
              <Field label="Rating (out of 5)" type="number" value={formData.rating} onChange={(v) => handleFormChange('rating', v)} />
              
              <div>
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
                {modalMode === 'add' ? 'Add Operator' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Operator?</h3>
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

export default BusOperators