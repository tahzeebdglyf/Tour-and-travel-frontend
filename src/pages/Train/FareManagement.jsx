import { useState, useRef, useEffect } from 'react'
import {
  IndianRupee, TrendingUp, Milestone, CheckCircle2,
  Search, Eye, Pencil, Trash2, Plus, X, Calculator, ChevronDown
} from 'lucide-react'

const initialFares = [
  { id: 1, classCode: 'SL', className: 'Sleeper', minDistance: 0, maxDistance: 200, ratePerKm: 0.55, minFare: 100, status: 'Active' },
  { id: 2, classCode: 'SL', className: 'Sleeper', minDistance: 201, maxDistance: 1000, ratePerKm: 0.48, minFare: 150, status: 'Active' },
  { id: 3, classCode: '3A', className: 'AC 3 Tier', minDistance: 0, maxDistance: 200, ratePerKm: 1.15, minFare: 250, status: 'Active' },
  { id: 4, classCode: '3A', className: 'AC 3 Tier', minDistance: 201, maxDistance: 1000, ratePerKm: 1.05, minFare: 300, status: 'Active' },
  { id: 5, classCode: '2A', className: 'AC 2 Tier', minDistance: 0, maxDistance: 1000, ratePerKm: 1.65, minFare: 400, status: 'Active' },
  { id: 6, classCode: '1A', className: 'First AC', minDistance: 0, maxDistance: 1000, ratePerKm: 2.85, minFare: 750, status: 'Active' },
  { id: 7, classCode: 'CC', className: 'AC Chair Car', minDistance: 0, maxDistance: 500, ratePerKm: 0.95, minFare: 200, status: 'Inactive' },
]

const classOptions = ['1A', '2A', '3A', 'SL', 'CC', 'EC', '2S']

const emptyForm = {
  classCode: 'SL', className: '', minDistance: '', maxDistance: '', ratePerKm: '', minFare: '', status: 'Active'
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

function FareManagement() {
  const [fares, setFares] = useState(initialFares)
  const [searchTerm, setSearchTerm] = useState('')
  const [classFilter, setClassFilter] = useState('')

  // Fare calculator
  const [calcClass, setCalcClass] = useState('SL')
  const [calcDistance, setCalcDistance] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeFare, setActiveFare] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredFares = fares.filter((f) => {
    const matchesSearch =
      f.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.classCode.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesClass = classFilter ? f.classCode === classFilter : true
    return matchesSearch && matchesClass
  })

  const totalRules = fares.length
  const activeRules = fares.filter((f) => f.status === 'Active').length
  const avgRate = fares.length > 0 ? (fares.reduce((sum, f) => sum + Number(f.ratePerKm), 0) / fares.length).toFixed(2) : '0.00'

  const openView = (f) => { setActiveFare(f); setModalMode('view') }
  const openEdit = (f) => { setActiveFare(f); setFormData({ ...f }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveFare(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.classCode.trim() || !formData.className.trim()) return

    const payload = {
      ...formData,
      minDistance: Number(formData.minDistance) || 0,
      maxDistance: Number(formData.maxDistance) || 0,
      ratePerKm: Number(formData.ratePerKm) || 0,
      minFare: Number(formData.minFare) || 0,
    }

    if (modalMode === 'add') {
      setFares((prev) => [{ id: Date.now(), ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeFare) {
      setFares((prev) => prev.map((f) => (f.id === activeFare.id ? { ...f, ...payload } : f)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setFares((prev) => prev.filter((f) => f.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setFares((prev) =>
      prev.map((f) => f.id === id ? { ...f, status: f.status === 'Active' ? 'Inactive' : 'Active' } : f)
    )
  }

  // Calculate estimated fare based on class + distance
  const calculateFare = () => {
    const dist = Number(calcDistance)
    if (!dist || dist <= 0) return null

    const applicable = fares.find(
      (f) => f.classCode === calcClass && f.status === 'Active' && dist >= f.minDistance && dist <= f.maxDistance
    )
    if (!applicable) return null

    const calculated = dist * applicable.ratePerKm
    return Math.max(calculated, applicable.minFare)
  }

  const estimatedFare = calculateFare()

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Fare Management</h1>
          
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Fare Rule
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><IndianRupee size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Fare Rules</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalRules}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Active Rules</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeRules}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><TrendingUp size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Avg Rate/km</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">₹{avgRate}</p>
        </div>
      </div>

      {/* Fare Calculator */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <h3 className="font-semibold text-gray-800 text-sm mb-3 flex items-center gap-2">
          <Calculator size={16} className="text-blue-600 shrink-0" /> Fare Calculator
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <CustomSelect
              label="Class"
              value={calcClass}
              onChange={setCalcClass}
              placeholder="Select class"
              options={classOptions.map((c) => ({ value: c, label: c }))}
            />
          </div>
          <div>
            <label className="text-[11px] text-gray-500 font-medium block mb-1">Distance (km)</label>
            <input
              type="number"
              placeholder="e.g. 450"
              value={calcDistance}
              onChange={(e) => setCalcDistance(e.target.value)}
              className="w-full border rounded-lg px-2.5 py-2 text-xs sm:text-sm text-gray-700 outline-none focus:border-blue-500 bg-white"
            />
          </div>
          <div className="bg-blue-50 rounded-lg px-3 py-2 text-center">
            <p className="text-[10px] text-gray-500">Estimated Fare</p>
            <p className="font-bold text-blue-600 text-sm">
              {estimatedFare !== null ? `₹ ${Math.round(estimatedFare)}` : '—'}
            </p>
          </div>
        </div>
        {calcDistance && estimatedFare === null && (
          <p className="text-[11px] text-orange-600 mt-2">No matching fare rule found for this class and distance</p>
        )}
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="text-[11px] text-gray-500 font-medium">Search</label>
          <div className="flex items-center gap-2 border rounded-lg px-2.5 py-1.5 mt-1 focus-within:border-blue-500">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search class name or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <CustomSelect
            label="Class"
            value={classFilter}
            onChange={setClassFilter}
            placeholder="All Classes"
            options={[
              { value: '', label: 'All Classes' },
              ...classOptions.map((c) => ({ value: c, label: c })),
            ]}
          />
        </div>
      </div>

      {/* MOBILE: Card list */}
      <div className="sm:hidden space-y-3">
        {filteredFares.length === 0 && (
          <p className="text-center text-gray-400 py-6 text-xs sm:text-sm">No fare rules found</p>
        )}
        {filteredFares.map((f) => (
          <div key={f.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5">
            <div className="flex items-start justify-between mb-2 gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{f.classCode} - {f.className}</p>
                <p className="text-[10px] text-gray-400">{f.minDistance} - {f.maxDistance} km</p>
              </div>
              <button
                onClick={() => toggleStatus(f.id)}
                className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 cursor-pointer ${
                  f.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                }`}
              >
                {f.status}
              </button>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span>₹{f.ratePerKm}/km</span>
              <span className="font-semibold text-gray-800">Min: ₹{f.minFare}</span>
            </div>
            <div className="flex justify-end gap-1 mt-3 pt-2 border-t border-gray-50 text-gray-500">
              <button onClick={() => openView(f)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                <Eye size={15} />
              </button>
              <button onClick={() => openEdit(f)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                <Pencil size={15} />
              </button>
              <button onClick={() => confirmDelete(f.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP: Table */}
      <div className="hidden sm:block bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs sm:text-sm min-w-[650px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">Class</th>
                <th className="pb-2 font-normal pr-3">Distance Range</th>
                <th className="pb-2 font-normal pr-3">Rate/km (₹)</th>
                <th className="pb-2 font-normal pr-3">Min Fare (₹)</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredFares.length === 0 && (
                <tr><td colSpan={6} className="text-center text-gray-400 py-6">No fare rules found</td></tr>
              )}
              {filteredFares.map((f) => (
                <tr key={f.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-gray-800">{f.classCode}</p>
                    <p className="text-[10px] text-gray-400">{f.className}</p>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600 flex items-center gap-1 whitespace-nowrap">
                    <Milestone size={12} className="text-gray-400 shrink-0" /> {f.minDistance} - {f.maxDistance} km
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">₹{f.ratePerKm}</td>
                  <td className="py-2.5 pr-3 font-medium text-gray-800 whitespace-nowrap">₹{f.minFare}</td>
                  <td className="py-2.5 pr-3">
                    <button
                      onClick={() => toggleStatus(f.id)}
                      className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap cursor-pointer ${
                        f.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {f.status}
                    </button>
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-1 text-gray-500">
                      <button onClick={() => openView(f)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                        <Eye size={15} />
                      </button>
                      <button onClick={() => openEdit(f)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => confirmDelete(f.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 mt-4">
          Showing {filteredFares.length} of {fares.length} fare rules
        </p>
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeFare && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Fare Rule Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Class" value={`${activeFare.classCode} - ${activeFare.className}`} />
              <Row label="Distance Range" value={`${activeFare.minDistance} - ${activeFare.maxDistance} km`} />
              <Row label="Rate per km" value={`₹${activeFare.ratePerKm}`} />
              <Row label="Minimum Fare" value={`₹${activeFare.minFare}`} />
              <Row label="Status" value={activeFare.status} />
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
              {modalMode === 'add' ? 'Add New Fare Rule' : 'Edit Fare Rule'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <CustomSelect
                label="Class Code"
                value={formData.classCode}
                onChange={(val) => handleFormChange('classCode', val)}
                placeholder="Select class"
                options={classOptions.map((c) => ({ value: c, label: c }))}
              />
              <Field label="Class Name *" value={formData.className} onChange={(v) => handleFormChange('className', v)} />
              <Field label="Min Distance (km)" type="number" value={formData.minDistance} onChange={(v) => handleFormChange('minDistance', v)} />
              <Field label="Max Distance (km)" type="number" value={formData.maxDistance} onChange={(v) => handleFormChange('maxDistance', v)} />
              <Field label="Rate per km (₹)" type="number" value={formData.ratePerKm} onChange={(v) => handleFormChange('ratePerKm', v)} />
              <Field label="Minimum Fare (₹)" type="number" value={formData.minFare} onChange={(v) => handleFormChange('minFare', v)} />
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
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Add Fare Rule' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Fare Rule?</h3>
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

export default FareManagement