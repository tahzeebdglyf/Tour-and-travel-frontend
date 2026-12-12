import { useState, useRef, useEffect } from 'react'
import {
  Sofa, Bus, Layers, CheckCircle2,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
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

// Seat map generator: creates a simple grid layout based on config
function generateSeats(rows, layoutType) {
  const seats = []
  const cols = layoutType === 'Sleeper' ? 3 : 4 // sleeper: 2+1, seater: 2+2
  let seatNum = 1

  for (let r = 0; r < rows; r++) {
    const row = []
    for (let c = 0; c < cols; c++) {
      const isAisle = c === 2
      if (isAisle) {
        row.push({ type: 'aisle' })
      } else {
        row.push({ type: 'seat', number: `S${seatNum}`, booked: Math.random() > 0.6 })
        seatNum++
      }
    }
    seats.push(row)
  }
  return seats
}

const initialLayouts = [
  { id: 1, name: 'Standard AC Sleeper - 40', busType: 'AC Sleeper', totalSeats: 40, rows: 20, decks: 'Single Deck', status: 'Active' },
  { id: 2, name: 'AC Seater - 45', busType: 'AC Seater', totalSeats: 45, rows: 12, decks: 'Single Deck', status: 'Active' },
  { id: 3, name: 'Double Decker Sleeper - 60', busType: 'AC Sleeper', totalSeats: 60, rows: 30, decks: 'Double Deck', status: 'Active' },
  { id: 4, name: 'Non-AC Seater - 50', busType: 'Non-AC Seater', totalSeats: 50, rows: 13, decks: 'Single Deck', status: 'Inactive' },
]

const busTypeOptions = ['AC Sleeper', 'AC Seater', 'Non-AC Sleeper', 'Non-AC Seater']
const deckOptions = ['Single Deck', 'Double Deck']

const emptyForm = {
  name: '', busType: 'AC Seater', totalSeats: '', rows: '', decks: 'Single Deck', status: 'Active'
}

function SeatLayouts() {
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
  const totalCapacity = layouts.reduce((sum, l) => sum + Number(l.totalSeats), 0)

  const openView = (l) => { setActiveLayout(l); setModalMode('view') }
  const openEdit = (l) => { setActiveLayout(l); setFormData({ ...l }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveLayout(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.name.trim() || !formData.totalSeats) return

    const payload = {
      ...formData,
      totalSeats: Number(formData.totalSeats) || 0,
      rows: Number(formData.rows) || Math.ceil(Number(formData.totalSeats) / 4),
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

  const RowActions = ({ item }) => (
    <div className="flex items-center gap-1 text-gray-500">
      <button onClick={() => openView(item)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
        <Eye size={15} />
      </button>
      <button onClick={() => openEdit(item)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
        <Pencil size={15} />
      </button>
      <button onClick={() => confirmDelete(item.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
        <Trash2 size={15} />
      </button>
    </div>
  )

  const StatusBadge = ({ id, status }) => (
    <button
      onClick={() => toggleStatus(id)}
      className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap cursor-pointer ${
        status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
      }`}
    >
      {status}
    </button>
  )

  return (
    <div className="space-y-4 sm:space-y-5 mt-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Seat Layouts</h1>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
            Dashboard <span className="mx-1">›</span> Bus Management <span className="mx-1">›</span> Seat Layouts
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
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
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Seat Capacity</p>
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

      {/* Layout Cards with mini seat preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
        {filteredLayouts.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No seat layouts found</p>
        )}
        {filteredLayouts.map((l) => {
          const previewRows = Math.min(4, Math.ceil(l.rows / (l.decks === 'Double Deck' ? 2 : 1)))
          const previewSeats = generateSeats(previewRows, l.busType.includes('Sleeper') ? 'Sleeper' : 'Seater')

          return (
            <div key={l.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3 gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{l.name}</p>
                  <p className="text-[10px] sm:text-[11px] text-gray-400">{l.busType} · {l.decks}</p>
                </div>
                <StatusBadge id={l.id} status={l.status} />
              </div>

              {/* Mini seat map preview */}
              <div className="bg-gray-50 rounded-lg p-3 mb-3 flex justify-center overflow-x-auto scrollbar-hide">
                <div className="space-y-1 shrink-0">
                  {previewSeats.map((row, ri) => (
                    <div key={ri} className="flex gap-1">
                      {row.map((seat, ci) =>
                        seat.type === 'aisle' ? (
                          <div key={ci} className="w-3" />
                        ) : (
                          <div
                            key={ci}
                            className={`w-4 h-4 rounded-xs ${
                              seat.booked ? 'bg-gray-300' : 'bg-blue-500'
                            }`}
                            title={seat.number}
                          />
                        )
                      )}
                    </div>
                  ))}
                  <p className="text-[9px] text-gray-400 text-center pt-1">Preview (first {previewRows} rows)</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-2 text-[10px]">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-blue-500"></span> Available</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-gray-300"></span> Booked</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center mb-3">
                <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                  <p className="font-bold text-gray-800 text-xs sm:text-sm">{l.totalSeats}</p>
                  <p className="text-[9px] text-gray-500">Total Seats</p>
                </div>
                <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                  <p className="font-bold text-gray-800 text-xs sm:text-sm">{l.rows}</p>
                  <p className="text-[9px] text-gray-500">Rows</p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-1 pt-2 border-t border-gray-50">
                <RowActions item={l} />
              </div>
            </div>
          )
        })}
      </div>

      {/* View Modal - full seat map */}
      {modalMode === 'view' && activeLayout && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-0.5">{activeLayout.name}</h3>
            <p className="text-xs text-gray-400 mb-4">{activeLayout.busType} · {activeLayout.decks}</p>

            <div className="bg-gray-50 rounded-lg p-4 flex justify-center mb-4 overflow-x-auto scrollbar-hide">
              <div className="space-y-1.5 shrink-0">
                <div className="flex justify-center mb-2">
                  <div className="bg-gray-200 text-gray-500 text-[9px] px-3 py-1 rounded-t-lg">Driver</div>
                </div>
                {generateSeats(activeLayout.rows, activeLayout.busType.includes('Sleeper') ? 'Sleeper' : 'Seater').map((row, ri) => (
                  <div key={ri} className="flex gap-1.5 justify-center">
                    {row.map((seat, ci) =>
                      seat.type === 'aisle' ? (
                        <div key={ci} className="w-4" />
                      ) : (
                        <div
                          key={ci}
                          className={`w-6 h-6 rounded flex items-center justify-center text-[7px] font-medium ${
                            seat.booked ? 'bg-gray-300 text-gray-500' : 'bg-blue-500 text-white'
                          }`}
                        >
                          {seat.number.replace('S', '')}
                        </div>
                      )
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 justify-center mb-4 text-[11px]">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-blue-500"></span> Available</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-gray-300"></span> Booked</span>
            </div>

            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Total Seats" value={activeLayout.totalSeats} />
              <Row label="Rows" value={activeLayout.rows} />
              <Row label="Deck Type" value={activeLayout.decks} />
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
                label="Bus Type"
                value={formData.busType}
                onChange={(v) => handleFormChange('busType', v)}
                options={busTypeOptions.map((t) => ({ value: t, label: t }))}
              />
              <CustomSelect
                label="Deck Type"
                value={formData.decks}
                onChange={(v) => handleFormChange('decks', v)}
                options={deckOptions.map((d) => ({ value: d, label: d }))}
              />
              <Field label="Total Seats *" type="number" value={formData.totalSeats} onChange={(v) => handleFormChange('totalSeats', v)} />
              <Field label="Rows (leave blank to auto-calc)" type="number" value={formData.rows} onChange={(v) => handleFormChange('rows', v)} />
              <div className="sm:col-span-2">
                <CustomSelect
                  label="Status"
                  value={formData.status}
                  onChange={(v) => handleFormChange('status', v)}
                  options={[
                    { value: 'Active', label: 'Active' },
                    { value: 'Inactive', label: 'Inactive' },
                  ]}
                />
              </div>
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

export default SeatLayouts