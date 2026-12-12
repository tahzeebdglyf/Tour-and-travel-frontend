import { useState, useRef, useEffect } from 'react'
import {
  Calendar, Clock, Plane, CheckCircle2,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const daysList = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const initialSchedules = [
  { id: 1, flightNo: '6E-201', route: 'DEL → BOM', airline: 'IndiGo', departure: '06:00 AM', arrival: '08:15 AM', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], status: 'Active' },
  { id: 2, flightNo: 'AI-864', route: 'BOM → DEL', airline: 'Air India', departure: '09:30 AM', arrival: '11:50 AM', days: ['Mon', 'Wed', 'Fri', 'Sun'], status: 'Active' },
  { id: 3, flightNo: 'UK-955', route: 'DEL → BLR', airline: 'Vistara', departure: '02:15 PM', arrival: '05:00 PM', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], status: 'Active' },
  { id: 4, flightNo: 'SG-421', route: 'COK → BOM', airline: 'SpiceJet', departure: '07:45 AM', arrival: '09:35 AM', days: ['Tue', 'Thu', 'Sat'], status: 'Active' },
  { id: 5, flightNo: 'I5-1102', route: 'DEL → HYD', airline: 'AirAsia', departure: '11:00 PM', arrival: '01:00 AM', days: ['Mon', 'Wed', 'Fri'], status: 'Inactive' },
  { id: 6, flightNo: 'QP-1301', route: 'DEL → GOI', airline: 'Akasa Air', departure: '04:20 PM', arrival: '06:30 PM', days: ['Daily'], status: 'Active' },
]

const emptyForm = {
  flightNo: '', route: '', airline: '', departure: '', arrival: '', days: [], status: 'Active'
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
        <ChevronDown size={14} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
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

function FlightSchedules() {
  const [schedules, setSchedules] = useState(initialSchedules)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeSchedule, setActiveSchedule] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredSchedules = schedules.filter((s) => {
    const matchesSearch =
      s.flightNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.airline.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? s.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalSchedules = schedules.length
  const activeSchedules = schedules.filter((s) => s.status === 'Active').length
  const dailyFlights = schedules.filter((s) => s.days.includes('Daily') || s.days.length === 7).length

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
    if (!formData.flightNo.trim() || !formData.route.trim()) return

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

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Flight Schedules</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
        >
          <Plus size={16} /> Add Schedule
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><Calendar size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Total Schedules</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalSchedules}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Active Schedules</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeSchedules}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3 col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Plane size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Daily Flights</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{dailyFlights}</p>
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
              placeholder="Search flight no, route, airline..."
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
          <table className="w-full text-xs min-w-[650px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">Flight No.</th>
                <th className="pb-2 font-normal pr-3">Route</th>
                <th className="pb-2 font-normal pr-3">Airline</th>
                <th className="pb-2 font-normal pr-3">Departure</th>
                <th className="pb-2 font-normal pr-3">Arrival</th>
                <th className="pb-2 font-normal pr-3">Operating Days</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredSchedules.length === 0 && (
                <tr><td colSpan={8} className="text-center text-gray-400 py-6">No schedules found</td></tr>
              )}
              {filteredSchedules.map((s) => (
                <tr key={s.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-semibold text-gray-800">{s.flightNo}</td>
                  <td className="py-2.5 pr-3 text-gray-700">{s.route}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{s.airline}</td>
                  <td className="py-2.5 pr-3 text-gray-600 flex items-center gap-1">
                    <Clock size={12} className="text-gray-400 shrink-0" /> {s.departure}
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600">{s.arrival}</td>
                  <td className="py-2.5 pr-3">
                    <div className="flex flex-wrap gap-1">
                      {(s.days.includes('Daily') ? ['Daily'] : s.days).map((d) => (
                        <span key={d} className="bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded text-[10px]">
                          {d}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-2.5 pr-3">
                    <button
                      onClick={() => toggleStatus(s.id)}
                      className={`px-2 py-0.5 rounded-full text-[10px] cursor-pointer ${
                        s.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {s.status}
                    </button>
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Eye size={14} className="hover:text-blue-600 cursor-pointer" onClick={() => openView(s)} />
                      <Pencil size={14} className="hover:text-green-600 cursor-pointer" onClick={() => openEdit(s)} />
                      <Trash2 size={14} className="hover:text-red-600 cursor-pointer" onClick={() => confirmDelete(s.id)} />
                    </div>
                  </td>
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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[90vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Schedule Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Flight No." value={activeSchedule.flightNo} />
              <Row label="Route" value={activeSchedule.route} />
              <Row label="Airline" value={activeSchedule.airline} />
              <Row label="Departure" value={activeSchedule.departure} />
              <Row label="Arrival" value={activeSchedule.arrival} />
              <Row label="Operating Days" value={activeSchedule.days.join(', ')} />
              <Row label="Status" value={activeSchedule.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Close</button>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[90vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">
              {modalMode === 'add' ? 'Add New Schedule' : 'Edit Schedule'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <Field label="Flight No. *" value={formData.flightNo} onChange={(v) => handleFormChange('flightNo', v)} />
              <Field label="Route (e.g. DEL → BOM) *" value={formData.route} onChange={(v) => handleFormChange('route', v)} />
              <Field label="Airline" value={formData.airline} onChange={(v) => handleFormChange('airline', v)} />
              <Field label="Departure Time" value={formData.departure} onChange={(v) => handleFormChange('departure', v)} />
              <Field label="Arrival Time" value={formData.arrival} onChange={(v) => handleFormChange('arrival', v)} />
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

            <div className="mt-3">
              <label className="text-[11px] text-gray-500">Operating Days</label>
              <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-1.5">
                {daysList.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-2 py-1 sm:px-2.5 rounded-lg text-xs border transition ${
                      formData.days.includes(day)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700">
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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Schedule?</h3>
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
        className="w-full mt-1 border rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500 text-xs bg-white"
      />
    </div>
  )
}

export default FlightSchedules