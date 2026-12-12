import { useState, useRef, useEffect } from 'react'
import {
  Calendar, Clock, Bus, CheckCircle2,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const daysList = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const initialSchedules = [
  { id: 1, busNo: 'RL-2201', route: 'Delhi → Jaipur', operator: 'RedLine Travels', departure: '10:00 PM', arrival: '03:30 AM', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], status: 'Active' },
  { id: 2, busNo: 'SN-0891', route: 'Mumbai → Pune', operator: 'Shivneri Express', departure: '06:30 AM', arrival: '09:45 AM', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], status: 'Active' },
  { id: 3, busNo: 'KPN-4521', route: 'Bangalore → Chennai', operator: 'KPN Travels', departure: '11:15 PM', arrival: '06:00 AM', days: ['Mon', 'Wed', 'Fri', 'Sun'], status: 'Active' },
  { id: 4, busNo: 'ZB-1120', route: 'Delhi → Chandigarh', operator: 'Zingbus', departure: '07:00 AM', arrival: '11:00 AM', days: ['Tue', 'Thu', 'Sat'], status: 'Active' },
  { id: 5, busNo: 'OT-3305', route: 'Hyderabad → Vizag', operator: 'Orange Travels', departure: '09:00 PM', arrival: '06:30 AM', days: ['Mon', 'Wed', 'Fri'], status: 'Inactive' },
  { id: 6, busNo: 'PT-7710', route: 'Ahmedabad → Udaipur', operator: 'Patel Travels', departure: '01:30 PM', arrival: '06:30 PM', days: ['Daily'], status: 'Active' },
]

const emptyForm = {
  busNo: '', route: '', operator: '', departure: '', arrival: '', days: [], status: 'Active'
}

// Custom Select Component for Overflow Fix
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

function BusSchedules() {
  const [schedules, setSchedules] = useState(initialSchedules)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeSchedule, setActiveSchedule] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredSchedules = schedules.filter((s) => {
    const matchesSearch =
      s.busNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.operator.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? s.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalSchedules = schedules.length
  const activeSchedules = schedules.filter((s) => s.status === 'Active').length
  const dailyBuses = schedules.filter((s) => s.days.includes('Daily') || s.days.length === 7).length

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
    if (!formData.busNo.trim() || !formData.route.trim()) return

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
    /* 🔴 Fixed Top Padding for Desktop / Layout Safety */
    <div className="w-full space-y-4 sm:space-y-6 pt-2 sm:pt-4 mt-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Bus Schedules</h1>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
            Dashboard <span className="mx-1">›</span> Bus Management <span className="mx-1">›</span> Schedules
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2.5 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Schedule
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-gray-100 shadow-xs p-3.5 sm:p-4">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-2 rounded-lg shrink-0"><Calendar size={16} /></div>
            <p className="text-xs text-gray-500 font-medium truncate">Total Schedules</p>
          </div>
          <p className="font-bold text-gray-800 text-lg sm:text-xl mt-2">{totalSchedules}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-xs p-3.5 sm:p-4">
          <div className="flex items-center gap-2">
            <div className="bg-green-500 text-white p-2 rounded-lg shrink-0"><CheckCircle2 size={16} /></div>
            <p className="text-xs text-gray-500 font-medium truncate">Active Schedules</p>
          </div>
          <p className="font-bold text-gray-800 text-lg sm:text-xl mt-2">{activeSchedules}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-xs p-3.5 sm:p-4">
          <div className="flex items-center gap-2">
            <div className="bg-purple-600 text-white p-2 rounded-lg shrink-0"><Bus size={16} /></div>
            <p className="text-xs text-gray-500 font-medium truncate">Daily Buses</p>
          </div>
          <p className="font-bold text-gray-800 text-lg sm:text-xl mt-2">{dailyBuses}</p>
        </div>
      </div>

      {/* Search + Filter Bar */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-xs p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="text-[11px] text-gray-500 font-medium">Search</label>
          <div className="flex items-center gap-2 border rounded-lg px-3 py-2 mt-1 focus-within:border-blue-500 bg-white">
            <Search size={15} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search bus no, route, operator..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs sm:text-sm w-full outline-none bg-transparent"
            />
          </div>
        </div>

        <div className="w-full sm:w-48">
          <label className="text-[11px] text-gray-500 font-medium">Status</label>
          <CustomSelect
            options={['Active', 'Inactive']}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            placeholder="All Status"
          />
        </div>
      </div>

      {/* Mobile View: Cards */}
      <div className="block sm:hidden space-y-3">
        {filteredSchedules.length === 0 && (
          <p className="text-center text-gray-400 py-6 text-xs">No schedules found</p>
        )}
        {filteredSchedules.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-gray-100 shadow-xs p-3.5">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-semibold text-gray-800 text-sm">{s.busNo}</p>
                <p className="text-xs text-gray-600">{s.route}</p>
                <p className="text-[11px] text-gray-400">{s.operator}</p>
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

      {/* Desktop/Tablet View: Table */}
      <div className="hidden sm:block bg-white rounded-xl border border-gray-100 shadow-xs p-4">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs sm:text-sm min-w-[650px]">
            <thead>
              <tr className="text-gray-400 text-left border-b pb-2">
                <th className="pb-3 font-medium pr-3">Bus No.</th>
                <th className="pb-3 font-medium pr-3">Route</th>
                <th className="pb-3 font-medium pr-3">Operator</th>
                <th className="pb-3 font-medium pr-3">Departure</th>
                <th className="pb-3 font-medium pr-3">Arrival</th>
                <th className="pb-3 font-medium pr-3">Operating Days</th>
                <th className="pb-3 font-medium pr-3">Status</th>
                <th className="pb-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredSchedules.length === 0 && (
                <tr><td colSpan={8} className="text-center text-gray-400 py-6">No schedules found</td></tr>
              )}
              {filteredSchedules.map((s) => (
                <tr key={s.id} className="border-b last:border-0 hover:bg-gray-50/80 transition">
                  <td className="py-3 pr-3 font-semibold text-gray-800 whitespace-nowrap">{s.busNo}</td>
                  <td className="py-3 pr-3 text-gray-700 whitespace-nowrap">{s.route}</td>
                  <td className="py-3 pr-3 text-gray-600 whitespace-nowrap">{s.operator}</td>
                  <td className="py-3 pr-3 text-gray-600 whitespace-nowrap">
                    <span className="flex items-center gap-1">
                      <Clock size={13} className="text-gray-400 shrink-0" /> {s.departure}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-gray-600 whitespace-nowrap">{s.arrival}</td>
                  <td className="py-3 pr-3">
                    <div className="max-w-[170px]"><DaysBadges days={s.days} /></div>
                  </td>
                  <td className="py-3 pr-3"><StatusBadge id={s.id} status={s.status} /></td>
                  <td className="py-3"><RowActions item={s} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-400 mt-4">
          Showing {filteredSchedules.length} of {schedules.length} schedules
        </p>
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeSchedule && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-5 relative max-h-[85vh] overflow-y-auto shadow-2xl">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-base">Schedule Details</h3>
            <div className="space-y-2.5 text-xs sm:text-sm">
              <Row label="Bus No." value={activeSchedule.busNo} />
              <Row label="Route" value={activeSchedule.route} />
              <Row label="Operator" value={activeSchedule.operator} />
              <Row label="Departure" value={activeSchedule.departure} />
              <Row label="Arrival" value={activeSchedule.arrival} />
              <Row label="Operating Days" value={activeSchedule.days.join(', ')} />
              <Row label="Status" value={activeSchedule.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-6 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2.5 rounded-lg hover:bg-gray-200 font-medium">Close</button>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto shadow-2xl">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-base">
              {modalMode === 'add' ? 'Add New Schedule' : 'Edit Schedule'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <Field label="Bus No. *" value={formData.busNo} onChange={(v) => handleFormChange('busNo', v)} />
              <Field label="Route (e.g. Delhi → Jaipur) *" value={formData.route} onChange={(v) => handleFormChange('route', v)} />
              <Field label="Operator" value={formData.operator} onChange={(v) => handleFormChange('operator', v)} />
              <Field label="Departure Time" value={formData.departure} onChange={(v) => handleFormChange('departure', v)} />
              <Field label="Arrival Time" value={formData.arrival} onChange={(v) => handleFormChange('arrival', v)} />
              
              <div>
                <label className="text-[11px] text-gray-500 font-medium">Status</label>
                <CustomSelect
                  options={['Active', 'Inactive']}
                  value={formData.status}
                  onChange={(val) => handleFormChange('status', val)}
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

            <div className="flex flex-col sm:flex-row gap-2 mt-6">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2.5 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Add Schedule' : 'Save Changes'}
              </button>
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2.5 rounded-lg hover:bg-gray-200">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5 shadow-2xl">
            <h3 className="font-semibold text-gray-800 mb-2 text-base">Delete Schedule?</h3>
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

export default BusSchedules