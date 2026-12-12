import { useState, useRef, useEffect } from 'react'
import {
  CalendarOff, AlertTriangle, CheckCircle2, Ban,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const initialBlackouts = [
  {
    id: 1, title: 'Diwali Peak Season', route: 'All Domestic Routes', airline: 'All Airlines',
    startDate: '2026-11-06', endDate: '2026-11-10', reason: 'Festival - High Demand Surge Pricing',
    status: 'Active'
  },
  {
    id: 2, title: 'Aircraft Maintenance', route: 'DEL → BOM', airline: 'IndiGo',
    startDate: '2026-08-12', endDate: '2026-08-14', reason: 'Scheduled Maintenance',
    status: 'Active'
  },
  {
    id: 3, title: 'Christmas & New Year', route: 'All International Routes', airline: 'All Airlines',
    startDate: '2026-12-22', endDate: '2027-01-02', reason: 'Festival - High Demand Surge Pricing',
    status: 'Active'
  },
  {
    id: 4, title: 'Republic Day Weekend', route: 'DEL → GOI', airline: 'Akasa Air',
    startDate: '2027-01-24', endDate: '2027-01-26', reason: 'Long Weekend - Limited Seats',
    status: 'Active'
  },
  {
    id: 5, title: 'Monsoon Route Suspension', route: 'COK → BOM', airline: 'SpiceJet',
    startDate: '2026-07-01', endDate: '2026-07-15', reason: 'Weather Conditions',
    status: 'Expired'
  },
]

const emptyForm = {
  title: '', route: '', airline: '', startDate: '', endDate: '', reason: '', status: 'Active'
}

const reasonOptions = [
  'Festival - High Demand Surge Pricing',
  'Scheduled Maintenance',
  'Weather Conditions',
  'Long Weekend - Limited Seats',
  'Government Restriction',
  'Other',
]

// Custom Select Component for Mobile Safety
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

function BlackoutDates() {
  const [blackouts, setBlackouts] = useState(initialBlackouts)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeBlackout, setActiveBlackout] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)
  const [formError, setFormError] = useState('')

  const filteredBlackouts = blackouts.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.airline.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? b.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalBlackouts = blackouts.length
  const activeBlackoutsCount = blackouts.filter((b) => b.status === 'Active').length
  const expiredCount = blackouts.filter((b) => b.status === 'Expired').length

  const openView = (b) => { setActiveBlackout(b); setModalMode('view') }
  const openEdit = (b) => { setActiveBlackout(b); setFormData({ ...b }); setFormError(''); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setFormError(''); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveBlackout(null); setFormData(emptyForm); setFormError('') }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (formError) setFormError('')
  }

  const handleSave = () => {
    if (!formData.title.trim() || !formData.route.trim()) {
      setFormError('Title aur Route zaroori hai')
      return
    }
    if (!formData.startDate || !formData.endDate) {
      setFormError('Start aur End date zaroori hai')
      return
    }
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      setFormError('End date, Start date se pehle nahi ho sakti')
      return
    }

    if (modalMode === 'add') {
      setBlackouts((prev) => [{ id: Date.now(), ...formData }, ...prev])
    } else if (modalMode === 'edit' && activeBlackout) {
      setBlackouts((prev) => prev.map((b) => (b.id === activeBlackout.id ? { ...b, ...formData } : b)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setBlackouts((prev) => prev.filter((b) => b.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setBlackouts((prev) =>
      prev.map((b) => b.id === id ? { ...b, status: b.status === 'Active' ? 'Expired' : 'Active' } : b)
    )
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Blackout Dates</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
        >
          <Plus size={16} /> Add Blackout Date
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><CalendarOff size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Total Periods</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalBlackouts}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shrink-0"><AlertTriangle size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Currently Active</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeBlackoutsCount}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3 col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2">
            <div className="bg-gray-400 text-white p-1.5 rounded-md shrink-0"><Ban size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Expired</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{expiredCount}</p>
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
              placeholder="Search title, route, airline..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <label className="text-[11px] text-gray-500">Status</label>
          <CustomSelect
            options={['Active', 'Expired']}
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
                <th className="pb-2 font-normal pr-3">Title</th>
                <th className="pb-2 font-normal pr-3">Route</th>
                <th className="pb-2 font-normal pr-3">Airline</th>
                <th className="pb-2 font-normal pr-3">Start Date</th>
                <th className="pb-2 font-normal pr-3">End Date</th>
                <th className="pb-2 font-normal pr-3">Reason</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredBlackouts.length === 0 && (
                <tr><td colSpan={8} className="text-center text-gray-400 py-6">No blackout dates found</td></tr>
              )}
              {filteredBlackouts.map((b) => (
                <tr key={b.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-semibold text-gray-800">{b.title}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{b.route}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{b.airline}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{formatDate(b.startDate)}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{formatDate(b.endDate)}</td>
                  <td className="py-2.5 pr-3 text-gray-600 max-w-[150px] truncate">{b.reason}</td>
                  <td className="py-2.5 pr-3">
                    <button
                      onClick={() => toggleStatus(b.id)}
                      className={`px-2 py-0.5 rounded-full text-[10px] cursor-pointer ${
                        b.status === 'Active' ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {b.status}
                    </button>
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Eye size={14} className="hover:text-blue-600 cursor-pointer" onClick={() => openView(b)} />
                      <Pencil size={14} className="hover:text-green-600 cursor-pointer" onClick={() => openEdit(b)} />
                      <Trash2 size={14} className="hover:text-red-600 cursor-pointer" onClick={() => confirmDelete(b.id)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 mt-4">
          Showing {filteredBlackouts.length} of {blackouts.length} blackout periods
        </p>
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeBlackout && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[90vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Blackout Date Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Title" value={activeBlackout.title} />
              <Row label="Route" value={activeBlackout.route} />
              <Row label="Airline" value={activeBlackout.airline} />
              <Row label="Start Date" value={formatDate(activeBlackout.startDate)} />
              <Row label="End Date" value={formatDate(activeBlackout.endDate)} />
              <Row label="Reason" value={activeBlackout.reason} />
              <Row label="Status" value={activeBlackout.status} />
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
              {modalMode === 'add' ? 'Add New Blackout Date' : 'Edit Blackout Date'}
            </h3>

            {formError && (
              <div className="bg-red-50 text-red-600 text-xs px-3 py-2 rounded-lg mb-3">{formError}</div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <Field label="Title *" value={formData.title} onChange={(v) => handleFormChange('title', v)} />
              </div>
              <Field label="Route (e.g. DEL → BOM or All Routes) *" value={formData.route} onChange={(v) => handleFormChange('route', v)} />
              <Field label="Airline (or All Airlines)" value={formData.airline} onChange={(v) => handleFormChange('airline', v)} />
              <Field label="Start Date *" type="date" value={formData.startDate} onChange={(v) => handleFormChange('startDate', v)} />
              <Field label="End Date *" type="date" value={formData.endDate} onChange={(v) => handleFormChange('endDate', v)} />
              <div>
                <label className="text-[11px] text-gray-500">Reason</label>
                <select
                  value={formData.reason}
                  onChange={(e) => handleFormChange('reason', e.target.value)}
                  className="w-full mt-1 border rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500 text-xs bg-white"
                >
                  <option value="">Select Reason</option>
                  {reasonOptions.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] text-gray-500">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => handleFormChange('status', e.target.value)}
                  className="w-full mt-1 border rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500 text-xs bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Expired">Expired</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700">
                {modalMode === 'add' ? 'Add Blackout Date' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Blackout Date?</h3>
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

export default BlackoutDates