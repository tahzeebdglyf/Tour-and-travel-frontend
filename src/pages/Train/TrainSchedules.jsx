import { useState, useRef, useEffect } from 'react'
import {
  Calendar, Clock, Train, CheckCircle2,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const daysList = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const initialSchedules = [
  { id: 1, trainNo: '12951', name: 'Mumbai Rajdhani', route: 'NDLS → BCT', departure: '04:30 PM', arrival: '08:20 AM', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], status: 'Active' },
  { id: 2, trainNo: '12301', name: 'Howrah Rajdhani', route: 'NDLS → HWH', departure: '04:50 PM', arrival: '09:55 AM', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], status: 'Active' },
  { id: 3, trainNo: '12009', name: 'Shatabdi Express', route: 'NDLS → LKO', departure: '06:10 AM', arrival: '12:40 PM', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], status: 'Active' },
  { id: 4, trainNo: '12622', name: 'Tamil Nadu Express', route: 'NDLS → MAS', departure: '10:30 PM', arrival: '07:40 AM', days: ['Daily'], status: 'Active' },
  { id: 5, trainNo: '12002', name: 'Bhopal Shatabdi', route: 'NDLS → BPL', departure: '06:00 AM', arrival: '01:45 PM', days: ['Mon', 'Wed', 'Fri', 'Sun'], status: 'Active' },
  { id: 6, trainNo: '12615', name: 'Grand Trunk Express', route: 'NDLS → MAS', departure: '06:40 PM', arrival: '05:40 AM', days: ['Tue', 'Thu', 'Sat'], status: 'Inactive' },
]

const emptyForm = {
  trainNo: '', name: '', route: '', departure: '', arrival: '', days: [], status: 'Active'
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

function TrainSchedules() {
  const [schedules, setSchedules] = useState(initialSchedules)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeSchedule, setActiveSchedule] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredSchedules = schedules.filter((s) => {
    const matchesSearch =
      s.trainNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.route.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? s.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalSchedules = schedules.length
  const activeSchedules = schedules.filter((s) => s.status === 'Active').length
  const dailyTrains = schedules.filter((s) => s.days.includes('Daily') || s.days.length === 7).length

  const openView = (s) => { setActiveSchedule(s); setModalMode('view') }
  const openEdit = (s) => { setActiveSchedule(s); setFormData({ ...s }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveSchedule(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const toggleDay = (day) => {
    setFormData((prev) => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter((d) => d !== day)
        : [...prev.days, day]
    }))
  }

  const handleSave = () => {
    if (!formData.trainNo.trim() || !formData.route.trim()) return

    if (modalMode === 'add') {
      setSchedules((prev) => [{ id: Date.now(), ...formData }, ...prev])
    } else if (modalMode === 'edit' && activeSchedule) {
      setSchedules((prev) =>
        prev.map((s) => (s.id === activeSchedule.id ? { ...s, ...formData } : s))
      )
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setSchedules((prev) => prev.filter((s) => s.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setSchedules((prev) =>
      prev.map((s) => s.id === id ? { ...s, status: s.status === 'Active' ? 'Inactive' : 'Active' } : s)
    )
  }

  const DaysBadges = ({ days }) => (
    <div className="flex flex-wrap gap-1">
      {(days.includes('Daily') ? ['Daily'] : days).map((d) => (
        <span key={d} className="bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded text-[10px]">
          {d}
        </span>
      ))}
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

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Train Schedules</h1>
         
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Schedule
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><Calendar size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Schedules</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalSchedules}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Active Schedules</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeSchedules}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Train size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Daily Trains</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{dailyTrains}</p>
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
              placeholder="Search train no, name, route..."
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

      {/* MOBILE: Card list */}
      <div className="sm:hidden space-y-3">
        {filteredSchedules.length === 0 && (
          <p className="text-center text-gray-400 py-6 text-xs sm:text-sm">No schedules found</p>
        )}
        {filteredSchedules.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5">
            <div className="flex items-start justify-between mb-2 gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{s.name}</p>
                <p className="text-xs text-gray-600 truncate">#{s.trainNo} · {s.route}</p>
              </div>
              <StatusBadge id={s.id} status={s.status} />
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
              <span className="flex items-center gap-1"><Clock size={12} className="text-gray-400 shrink-0" /> {s.departure}</span>
              <span>→</span>
              <span>{s.arrival}</span>
            </div>
            <DaysBadges days={s.days} />
            <div className="flex justify-end mt-3 pt-2 border-t border-gray-50">
              <RowActions item={s} />
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP/TABLET: Table */}
      <div className="hidden sm:block bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs sm:text-sm min-w-[650px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">Train</th>
                <th className="pb-2 font-normal pr-3">Route</th>
                <th className="pb-2 font-normal pr-3">Departure</th>
                <th className="pb-2 font-normal pr-3">Arrival</th>
                <th className="pb-2 font-normal pr-3">Operating Days</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredSchedules.length === 0 && (
                <tr><td colSpan={7} className="text-center text-gray-400 py-6">No schedules found</td></tr>
              )}
              {filteredSchedules.map((s) => (
                <tr key={s.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-gray-800">{s.name}</p>
                    <p className="text-[10px] text-gray-400">#{s.trainNo}</p>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-700 whitespace-nowrap">{s.route}</td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">
                    <span className="flex items-center gap-1">
                      <Clock size={12} className="text-gray-400 shrink-0" /> {s.departure}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{s.arrival}</td>
                  <td className="py-2.5 pr-3">
                    <div className="max-w-[180px]"><DaysBadges days={s.days} /></div>
                  </td>
                  <td className="py-2.5 pr-3"><StatusBadge id={s.id} status={s.status} /></td>
                  <td className="py-2.5"><RowActions item={s} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 mt-4">
          Showing {filteredSchedules.length} of {schedules.length} schedules
        </p>
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeSchedule && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Schedule Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Train No." value={activeSchedule.trainNo} />
              <Row label="Name" value={activeSchedule.name} />
              <Row label="Route" value={activeSchedule.route} />
              <Row label="Departure" value={activeSchedule.departure} />
              <Row label="Arrival" value={activeSchedule.arrival} />
              <Row label="Operating Days" value={activeSchedule.days.join(', ')} />
              <Row label="Status" value={activeSchedule.status} />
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
              {modalMode === 'add' ? 'Add New Schedule' : 'Edit Schedule'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <Field label="Train No. *" value={formData.trainNo} onChange={(v) => handleFormChange('trainNo', v)} />
              <Field label="Train Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              <div className="sm:col-span-2">
                <Field label="Route (e.g. NDLS → BCT) *" value={formData.route} onChange={(v) => handleFormChange('route', v)} />
              </div>
              <Field label="Departure Time" value={formData.departure} onChange={(v) => handleFormChange('departure', v)} />
              <Field label="Arrival Time" value={formData.arrival} onChange={(v) => handleFormChange('arrival', v)} />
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
              <label className="text-[11px] text-gray-500 font-medium">Operating Days</label>
              <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-1.5">
                {daysList.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-2.5 py-1 rounded-lg text-xs border transition ${
                      formData.days.includes(day)
                        ? 'bg-blue-600 text-white border-blue-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Add Schedule' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Schedule?</h3>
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

export default TrainSchedules