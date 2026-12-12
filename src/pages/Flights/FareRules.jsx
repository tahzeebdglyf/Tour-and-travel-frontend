import { useState, useRef, useEffect } from 'react'
import {
  FileText, IndianRupee, CheckCircle2, Percent,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const initialRules = [
  {
    id: 1, fareClass: 'Economy Saver', airline: 'IndiGo',
    cancellationFee: 3000, rescheduleFee: 2500, refundable: 'Partially Refundable',
    cancelWindow: '24 hrs before departure', status: 'Active'
  },
  {
    id: 2, fareClass: 'Economy Flexi', airline: 'IndiGo',
    cancellationFee: 1500, rescheduleFee: 1000, refundable: 'Refundable',
    cancelWindow: '2 hrs before departure', status: 'Active'
  },
  {
    id: 3, fareClass: 'Business Flexi', airline: 'Vistara',
    cancellationFee: 0, rescheduleFee: 0, refundable: 'Fully Refundable',
    cancelWindow: 'Anytime before departure', status: 'Active'
  },
  {
    id: 4, fareClass: 'Saver Fare', airline: 'Air India',
    cancellationFee: 3500, rescheduleFee: 3000, refundable: 'Non-Refundable',
    cancelWindow: 'No cancellation allowed', status: 'Active'
  },
  {
    id: 5, fareClass: 'Value Plus', airline: 'SpiceJet',
    cancellationFee: 2200, rescheduleFee: 1800, refundable: 'Partially Refundable',
    cancelWindow: '4 hrs before departure', status: 'Inactive'
  },
]

const emptyForm = {
  fareClass: '', airline: '', cancellationFee: '', rescheduleFee: '',
  refundable: 'Partially Refundable', cancelWindow: '', status: 'Active'
}

const refundableOptions = ['Fully Refundable', 'Partially Refundable', 'Non-Refundable']

// Custom Dropdown Component (Screen se bahar nahi jayega)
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

function FareRules() {
  const [rules, setRules] = useState(initialRules)
  const [searchTerm, setSearchTerm] = useState('')
  const [refundFilter, setRefundFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeRule, setActiveRule] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredRules = rules.filter((r) => {
    const matchesSearch =
      r.fareClass.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.airline.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRefund = refundFilter ? r.refundable === refundFilter : true
    return matchesSearch && matchesRefund
  })

  const totalRules = rules.length
  const activeRules = rules.filter((r) => r.status === 'Active').length
  const freeRefunds = rules.filter((r) => r.refundable === 'Fully Refundable').length

  const openView = (r) => { setActiveRule(r); setModalMode('view') }
  const openEdit = (r) => { setActiveRule(r); setFormData({ ...r }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveRule(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.fareClass.trim() || !formData.airline.trim()) return

    const payload = {
      ...formData,
      cancellationFee: Number(formData.cancellationFee) || 0,
      rescheduleFee: Number(formData.rescheduleFee) || 0,
    }

    if (modalMode === 'add') {
      setRules((prev) => [{ id: Date.now(), ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeRule) {
      setRules((prev) => prev.map((r) => (r.id === activeRule.id ? { ...r, ...payload } : r)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setRules((prev) => prev.filter((r) => r.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setRules((prev) =>
      prev.map((r) => r.id === id ? { ...r, status: r.status === 'Active' ? 'Inactive' : 'Active' } : r)
    )
  }

  const refundBadgeColor = (val) => {
    if (val === 'Fully Refundable') return 'bg-green-100 text-green-600'
    if (val === 'Partially Refundable') return 'bg-orange-100 text-orange-600'
    return 'bg-red-100 text-red-600'
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Fare Rules</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
        >
          <Plus size={16} /> Add Fare Rule
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><FileText size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Total Fare Rules</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalRules}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Active Rules</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeRules}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3 col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Percent size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Fully Refundable</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{freeRefunds}</p>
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
              placeholder="Search fare class or airline..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>

        {/* Custom Dropdown for Mobile View Safety */}
        <div className="w-full sm:w-48">
          <label className="text-[11px] text-gray-500">Refund Type</label>
          <CustomSelect
            options={refundableOptions}
            value={refundFilter}
            onChange={(val) => setRefundFilter(val)}
            placeholder="All Types"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs min-w-[650px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">Fare Class</th>
                <th className="pb-2 font-normal pr-3">Airline</th>
                <th className="pb-2 font-normal pr-3">Cancellation Fee</th>
                <th className="pb-2 font-normal pr-3">Reschedule Fee</th>
                <th className="pb-2 font-normal pr-3">Refund Type</th>
                <th className="pb-2 font-normal pr-3">Cancel Window</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRules.length === 0 && (
                <tr><td colSpan={8} className="text-center text-gray-400 py-6">No fare rules found</td></tr>
              )}
              {filteredRules.map((r) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-semibold text-gray-800">{r.fareClass}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{r.airline}</td>
                  <td className="py-2.5 pr-3 text-gray-600">
                    {r.cancellationFee === 0 ? 'Free' : `₹ ${r.cancellationFee}`}
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600">
                    {r.rescheduleFee === 0 ? 'Free' : `₹ ${r.rescheduleFee}`}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${refundBadgeColor(r.refundable)}`}>
                      {r.refundable}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600">{r.cancelWindow}</td>
                  <td className="py-2.5 pr-3">
                    <button
                      onClick={() => toggleStatus(r.id)}
                      className={`px-2 py-0.5 rounded-full text-[10px] cursor-pointer ${
                        r.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {r.status}
                    </button>
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Eye size={14} className="hover:text-blue-600 cursor-pointer" onClick={() => openView(r)} />
                      <Pencil size={14} className="hover:text-green-600 cursor-pointer" onClick={() => openEdit(r)} />
                      <Trash2 size={14} className="hover:text-red-600 cursor-pointer" onClick={() => confirmDelete(r.id)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 mt-4">
          Showing {filteredRules.length} of {rules.length} fare rules
        </p>
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeRule && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[90vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Fare Rule Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Fare Class" value={activeRule.fareClass} />
              <Row label="Airline" value={activeRule.airline} />
              <Row label="Cancellation Fee" value={activeRule.cancellationFee === 0 ? 'Free' : `₹ ${activeRule.cancellationFee}`} />
              <Row label="Reschedule Fee" value={activeRule.rescheduleFee === 0 ? 'Free' : `₹ ${activeRule.rescheduleFee}`} />
              <Row label="Refund Type" value={activeRule.refundable} />
              <Row label="Cancel Window" value={activeRule.cancelWindow} />
              <Row label="Status" value={activeRule.status} />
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
              {modalMode === 'add' ? 'Add New Fare Rule' : 'Edit Fare Rule'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <Field label="Fare Class *" value={formData.fareClass} onChange={(v) => handleFormChange('fareClass', v)} />
              <Field label="Airline *" value={formData.airline} onChange={(v) => handleFormChange('airline', v)} />
              <Field label="Cancellation Fee (₹)" type="number" value={formData.cancellationFee} onChange={(v) => handleFormChange('cancellationFee', v)} />
              <Field label="Reschedule Fee (₹)" type="number" value={formData.rescheduleFee} onChange={(v) => handleFormChange('rescheduleFee', v)} />
              <div>
                <label className="text-[11px] text-gray-500">Refund Type</label>
                <select
                  value={formData.refundable}
                  onChange={(e) => handleFormChange('refundable', e.target.value)}
                  className="w-full mt-1 border rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500 text-xs bg-white"
                >
                  {refundableOptions.map((r) => (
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
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <Field label="Cancellation Window (e.g. 24 hrs before departure)" value={formData.cancelWindow} onChange={(v) => handleFormChange('cancelWindow', v)} />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700">
                {modalMode === 'add' ? 'Add Rule' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Fare Rule?</h3>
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

export default FareRules