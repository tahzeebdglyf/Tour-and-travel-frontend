import { useState, useRef, useEffect } from 'react'
import {
  Train, Sofa, Layers, CheckCircle2,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

// Generate a simple train compartment layout: bays of 8 berths (6 main + 2 side)
function generateBerths(bays) {
  const berthTypes = ['LB', 'MB', 'UB', 'LB', 'MB', 'UB', 'SL', 'SU']
  const compartment = []
  let seatNum = 1

  for (let b = 0; b < bays; b++) {
    const bay = berthTypes.map((type) => ({
      type,
      number: seatNum++,
      booked: Math.random() > 0.55,
    }))
    compartment.push(bay)
  }
  return compartment
}

const berthColor = {
  LB: 'bg-blue-500', MB: 'bg-cyan-500', UB: 'bg-indigo-500', SL: 'bg-purple-500', SU: 'bg-pink-500'
}

const initialLayouts = [
  { id: 1, name: 'AC 3 Tier (3A) - Standard', coachType: '3A', totalBerths: 64, bays: 8, status: 'Active' },
  { id: 2, name: 'AC 2 Tier (2A) - Standard', coachType: '2A', totalBerths: 48, bays: 6, status: 'Active' },
  { id: 3, name: 'First AC (1A) - Premium', coachType: '1A', totalBerths: 24, bays: 3, status: 'Active' },
  { id: 4, name: 'Sleeper (SL) - Standard', coachType: 'SL', totalBerths: 72, bays: 9, status: 'Active' },
  { id: 5, name: 'AC Chair Car (CC)', coachType: 'CC', totalBerths: 78, bays: 10, status: 'Inactive' },
]

const coachTypeOptions = ['1A', '2A', '3A', 'SL', 'CC', 'EC', '2S']

const emptyForm = { name: '', coachType: '3A', totalBerths: '', bays: '', status: 'Active' }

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

function TrainSeatLayouts() {
  const [layouts, setLayouts] = useState(initialLayouts)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeLayout, setActiveLayout] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredLayouts = layouts.filter((l) => {
    const matchesSearch = l.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? l.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalLayouts = layouts.length
  const activeLayouts = layouts.filter((l) => l.status === 'Active').length
  const totalCapacity = layouts.reduce((sum, l) => sum + Number(l.totalBerths), 0)

  const openView = (l) => { setActiveLayout(l); setModalMode('view') }
  const openEdit = (l) => { setActiveLayout(l); setFormData({ ...l }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveLayout(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.name.trim() || !formData.totalBerths) return

    const payload = {
      ...formData,
      totalBerths: Number(formData.totalBerths) || 0,
      bays: Number(formData.bays) || Math.ceil(Number(formData.totalBerths) / 8),
    }

    if (modalMode === 'add') {
      setLayouts((prev) => [{ id: Date.now(), ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeLayout) {
      setLayouts((prev) => prev.map((l) => (l.id === activeLayout.id ? { ...l, ...payload } : l)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setLayouts((prev) => prev.filter((l) => l.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setLayouts((prev) =>
      prev.map((l) => l.id === id ? { ...l, status: l.status === 'Active' ? 'Inactive' : 'Active' } : l)
    )
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Seat / Berth Layouts</h1>
         
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Layout
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><Layers size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Layouts</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalLayouts}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Active</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeLayouts}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Sofa size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Berth Capacity</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalCapacity}</p>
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
              placeholder="Search layout name..."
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

      {/* Layout Cards with mini berth preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
        {filteredLayouts.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No layouts found</p>
        )}
        {filteredLayouts.map((l) => {
          const previewBays = Math.min(2, l.bays)
          const previewBerths = generateBerths(previewBays)

          return (
            <div key={l.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3 gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{l.name}</p>
                  <p className="text-[10px] sm:text-[11px] text-gray-400">Coach Type: {l.coachType}</p>
                </div>
                <button
                  onClick={() => toggleStatus(l.id)}
                  className={`px-2 py-0.5 rounded-full text-[9px] whitespace-nowrap shrink-0 cursor-pointer ${
                    l.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}
                >
                  {l.status}
                </button>
              </div>

              {/* Mini berth preview */}
              <div className="bg-gray-50 rounded-lg p-3 mb-3 overflow-x-auto scrollbar-hide">
                {previewBerths.map((bay, bi) => (
                  <div key={bi} className="flex items-center gap-1 mb-1 justify-center shrink-0">
                    {bay.map((berth, si) => (
                      <div
                        key={si}
                        className={`w-5 h-5 rounded-xs flex items-center justify-center text-[6px] font-medium text-white ${
                          berth.booked ? 'bg-gray-300 text-gray-500' : berthColor[berth.type]
                        }`}
                        title={`${berth.type} - ${berth.booked ? 'Booked' : 'Available'}`}
                      >
                        {berth.type}
                      </div>
                    ))}
                  </div>
                ))}
                <p className="text-[9px] text-gray-400 text-center pt-1">Preview (first {previewBays} bays)</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center mb-3">
                <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                  <p className="font-bold text-gray-800 text-xs sm:text-sm">{l.totalBerths}</p>
                  <p className="text-[9px] text-gray-500">Total Berths</p>
                </div>
                <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                  <p className="font-bold text-gray-800 text-xs sm:text-sm">{l.bays}</p>
                  <p className="text-[9px] text-gray-500">Bays</p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-1 pt-2 border-t border-gray-50 text-gray-500">
                <button onClick={() => openView(l)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                  <Eye size={15} />
                </button>
                <button onClick={() => openEdit(l)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                  <Pencil size={15} />
                </button>
                <button onClick={() => confirmDelete(l.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* View Modal - full berth map */}
      {modalMode === 'view' && activeLayout && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-0.5">{activeLayout.name}</h3>
            <p className="text-xs text-gray-400 mb-4">Coach Type: {activeLayout.coachType}</p>

            <div className="bg-gray-50 rounded-lg p-4 mb-4 overflow-x-auto scrollbar-hide">
              {generateBerths(activeLayout.bays).map((bay, bi) => (
                <div key={bi} className="flex items-center gap-1.5 mb-1.5 justify-center shrink-0">
                  {bay.map((berth, si) => (
                    <div
                      key={si}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded flex flex-col items-center justify-center text-[7px] font-medium text-white ${
                        berth.booked ? 'bg-gray-300 text-gray-500' : berthColor[berth.type]
                      }`}
                    >
                      <span>{berth.type}</span>
                      <span>{berth.number}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 justify-center mb-4 text-[10px]">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-blue-500"></span> Lower</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-cyan-500"></span> Middle</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-indigo-500"></span> Upper</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-purple-500"></span> Side Lower</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-pink-500"></span> Side Upper</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-gray-300"></span> Booked</span>
            </div>

            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Total Berths" value={activeLayout.totalBerths} />
              <Row label="Bays" value={activeLayout.bays} />
              <Row label="Coach Type" value={activeLayout.coachType} />
              <Row label="Status" value={activeLayout.status} />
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
              {modalMode === 'add' ? 'Add New Seat Layout' : 'Edit Seat Layout'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2">
                <Field label="Layout Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              </div>
              <CustomSelect
                label="Coach Type"
                value={formData.coachType}
                onChange={(val) => handleFormChange('coachType', val)}
                options={coachTypeOptions.map((t) => ({ value: t, label: t }))}
              />
              <CustomSelect
                label="Status"
                value={formData.status}
                onChange={(val) => handleFormChange('status', val)}
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                ]}
              />
              <Field label="Total Berths *" type="number" value={formData.totalBerths} onChange={(v) => handleFormChange('totalBerths', v)} />
              <Field label="Bays (leave blank to auto-calc)" type="number" value={formData.bays} onChange={(v) => handleFormChange('bays', v)} />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Add Layout' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Seat Layout?</h3>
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

export default TrainSeatLayouts