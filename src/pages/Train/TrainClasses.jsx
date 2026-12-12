import { useState, useRef, useEffect } from 'react'
import {
  Crown, Snowflake, Users, Armchair, Sofa, Ticket,
  CheckCircle2, Search, Eye, Pencil, Trash2, Plus, X, Percent, ChevronDown
} from 'lucide-react'

const classIcons = {
  '1A': Crown, '2A': Snowflake, '3A': Users, 'SL': Sofa, 'CC': Armchair, 'EC': Crown, '2S': Ticket,
}

const classColors = {
  '1A': 'bg-purple-50 text-purple-600',
  '2A': 'bg-blue-50 text-blue-600',
  '3A': 'bg-cyan-50 text-cyan-600',
  'SL': 'bg-orange-50 text-orange-600',
  'CC': 'bg-green-50 text-green-600',
  'EC': 'bg-pink-50 text-pink-600',
  '2S': 'bg-gray-50 text-gray-600',
}

const initialClasses = [
  { id: 1, code: '1A', name: 'First AC', fareMultiplier: 3.2, features: 'Private cabin, bedding, premium meals', busesUsing: 12, status: 'Active' },
  { id: 2, code: '2A', name: 'AC 2 Tier', fareMultiplier: 2.4, features: 'Curtained berths, bedding, meals', busesUsing: 45, status: 'Active' },
  { id: 3, code: '3A', name: 'AC 3 Tier', fareMultiplier: 1.8, features: 'AC coach, bedding, meals available', busesUsing: 68, status: 'Active' },
  { id: 4, code: 'SL', name: 'Sleeper', fareMultiplier: 1.0, features: 'Non-AC, basic berth, no bedding', busesUsing: 90, status: 'Active' },
  { id: 5, code: 'CC', name: 'AC Chair Car', fareMultiplier: 1.5, features: 'AC seating, meals on select trains', busesUsing: 22, status: 'Active' },
  { id: 6, code: 'EC', name: 'Executive Chair Car', fareMultiplier: 2.1, features: 'Wide reclining seats, premium meals', busesUsing: 8, status: 'Active' },
  { id: 7, code: '2S', name: 'Second Sitting', fareMultiplier: 0.6, features: 'Non-AC, basic seating', busesUsing: 35, status: 'Inactive' },
]

const emptyForm = { code: '', name: '', fareMultiplier: '', features: '', status: 'Active' }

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

function TrainClasses() {
  const [classes, setClasses] = useState(initialClasses)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeClass, setActiveClass] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredClasses = classes.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? c.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalClasses = classes.length
  const activeClasses = classes.filter((c) => c.status === 'Active').length
  const mostUsed = classes.length > 0 ? classes.reduce((max, c) => (c.busesUsing > max.busesUsing ? c : max), classes[0]) : null

  const openView = (c) => { setActiveClass(c); setModalMode('view') }
  const openEdit = (c) => { setActiveClass(c); setFormData({ ...c }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveClass(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.code.trim() || !formData.name.trim()) return

    const payload = {
      ...formData,
      code: formData.code.toUpperCase(),
      fareMultiplier: Number(formData.fareMultiplier) || 1,
    }

    if (modalMode === 'add') {
      setClasses((prev) => [{ id: Date.now(), busesUsing: 0, ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeClass) {
      setClasses((prev) => prev.map((c) => (c.id === activeClass.id ? { ...c, ...payload } : c)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setClasses((prev) => prev.filter((c) => c.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setClasses((prev) =>
      prev.map((c) => c.id === id ? { ...c, status: c.status === 'Active' ? 'Inactive' : 'Active' } : c)
    )
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Travel Classes</h1>
          
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Class
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><Ticket size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Classes</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalClasses}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Active</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeClasses}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Users size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Most Used</p>
          </div>
          <p className="font-bold text-gray-800 text-xs mt-1.5 truncate">{mostUsed?.code} - {mostUsed?.name}</p>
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
              placeholder="Search class name or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <CustomSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="All Status"
            options={[
              { value: '', label: 'All Status' },
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' },
            ]}
          />
        </div>
      </div>

      {/* Class Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {filteredClasses.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No classes found</p>
        )}
        {filteredClasses.map((c) => {
          const Icon = classIcons[c.code] || Ticket
          return (
            <div key={c.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3 gap-2">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center shrink-0 ${classColors[c.code] || 'bg-gray-50 text-gray-600'}`}>
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-gray-800 text-xs sm:text-sm">{c.code}</p>
                    <p className="text-[10px] sm:text-[11px] text-gray-500 truncate">{c.name}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleStatus(c.id)}
                  className={`px-2 py-0.5 rounded-full text-[9px] whitespace-nowrap shrink-0 cursor-pointer ${
                    c.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}
                >
                  {c.status}
                </button>
              </div>

              <p className="text-xs text-gray-500 mb-3 truncate">{c.features}</p>

              <div className="grid grid-cols-2 gap-2 text-center mb-3">
                <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                  <p className="font-bold text-gray-800 text-xs sm:text-sm flex items-center justify-center gap-1">
                    <Percent size={10} className="shrink-0" /> {c.fareMultiplier}x
                  </p>
                  <p className="text-[9px] text-gray-500">Fare Multiplier</p>
                </div>
                <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                  <p className="font-bold text-gray-800 text-xs sm:text-sm">{c.busesUsing}</p>
                  <p className="text-[9px] text-gray-500">Trains Using</p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-1 pt-2 border-t border-gray-50 text-gray-500">
                <button onClick={() => openView(c)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                  <Eye size={15} />
                </button>
                <button onClick={() => openEdit(c)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                  <Pencil size={15} />
                </button>
                <button onClick={() => confirmDelete(c.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeClass && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${classColors[activeClass.code] || 'bg-gray-50 text-gray-600'}`}>
                {(() => {
                  const Icon = classIcons[activeClass.code] || Ticket
                  return <Icon size={22} />
                })()}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-gray-800 text-sm sm:text-base truncate">{activeClass.code} - {activeClass.name}</h3>
              </div>
            </div>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Class Code" value={activeClass.code} />
              <Row label="Class Name" value={activeClass.name} />
              <Row label="Fare Multiplier" value={`${activeClass.fareMultiplier}x`} />
              <Row label="Features" value={activeClass.features} />
              <Row label="Trains Using" value={activeClass.busesUsing} />
              <Row label="Status" value={activeClass.status} />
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
              {modalMode === 'add' ? 'Add New Class' : 'Edit Class'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <Field label="Class Code * (e.g. 3A)" value={formData.code} onChange={(v) => handleFormChange('code', v)} />
              <Field label="Class Name * (e.g. AC 3 Tier)" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              <Field label="Fare Multiplier (e.g. 1.8)" type="number" value={formData.fareMultiplier} onChange={(v) => handleFormChange('fareMultiplier', v)} />
              
              <CustomSelect
                label="Status"
                value={formData.status}
                onChange={(val) => handleFormChange('status', val)}
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                ]}
              />

              <div className="sm:col-span-2">
                <Field label="Features (short description)" value={formData.features} onChange={(v) => handleFormChange('features', v)} />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Add Class' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Class?</h3>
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

export default TrainClasses