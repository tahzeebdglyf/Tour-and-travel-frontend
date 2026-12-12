import { useState, useRef, useEffect } from 'react'
import {
  RefreshCw, AlertTriangle, CheckCircle2, Clock,
  Search, Eye, Pencil, Trash2, Plus, X, Calendar, ChevronDown
} from 'lucide-react'

const initialRenewals = [
  { id: 1, appId: 'REN-30021', applicant: 'Rahul Sharma', oldPassportNo: 'M1234567', expiryDate: '2026-09-15', category: 'Normal', fee: 1500, submittedDate: '2026-07-20', status: 'Under Review' },
  { id: 2, appId: 'REN-30022', applicant: 'Priya Mehta', oldPassportNo: 'N7654321', expiryDate: '2026-08-10', category: 'Tatkal', fee: 3500, submittedDate: '2026-07-28', status: 'Issued' },
  { id: 3, appId: 'REN-30023', applicant: 'Amit Verma', oldPassportNo: 'P9988776', expiryDate: '2026-11-05', category: 'Normal', fee: 1500, submittedDate: '2026-08-01', status: 'Pending' },
  { id: 4, appId: 'REN-30024', applicant: 'Neha Singh', oldPassportNo: 'K5544332', expiryDate: '2026-08-20', category: 'Tatkal', fee: 3500, submittedDate: '2026-07-25', status: 'Under Review' },
  { id: 5, appId: 'REN-30025', applicant: 'Suresh Kumar', oldPassportNo: 'L1122334', expiryDate: '2027-01-15', category: 'Normal', fee: 1500, submittedDate: '2026-07-10', status: 'Issued' },
  { id: 6, appId: 'REN-30026', applicant: 'Kavita Rao', oldPassportNo: 'J9876543', expiryDate: '2026-08-05', category: 'Tatkal', fee: 3500, submittedDate: '2026-08-02', status: 'Pending' },
]

const categoryOptions = ['Normal', 'Tatkal']
const statusOptions = ['Pending', 'Under Review', 'Issued']

const emptyForm = { applicant: '', oldPassportNo: '', expiryDate: '', category: 'Normal', status: 'Pending' }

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

function RenewalRequests() {
  const [renewals, setRenewals] = useState(initialRenewals)
  const [searchTerm, setSearchTerm] = useState('')
  const [urgencyFilter, setUrgencyFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeRenewal, setActiveRenewal] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  // Calculate days until expiry
  const daysUntilExpiry = (dateStr) => {
    const today = new Date('2026-08-13') // reference "today" for demo
    const expiry = new Date(dateStr)
    const diff = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
    return diff
  }

  const urgencyLevel = (days) => {
    if (days < 0) return 'expired'
    if (days <= 30) return 'urgent'
    if (days <= 90) return 'soon'
    return 'normal'
  }

  const filteredRenewals = renewals.filter((r) => {
    const matchesSearch =
      r.applicant.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.appId.toLowerCase().includes(searchTerm.toLowerCase())
    const days = daysUntilExpiry(r.expiryDate)
    const urgency = urgencyLevel(days)
    const matchesUrgency = urgencyFilter ? urgency === urgencyFilter : true
    return matchesSearch && matchesUrgency
  })

  const totalRenewals = renewals.length
  const urgentCount = renewals.filter((r) => urgencyLevel(daysUntilExpiry(r.expiryDate)) === 'urgent').length
  const issuedCount = renewals.filter((r) => r.status === 'Issued').length

  const openView = (r) => { setActiveRenewal(r); setModalMode('view') }
  const openEdit = (r) => { setActiveRenewal(r); setFormData({ ...r }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveRenewal(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const handleSave = () => {
    if (!formData.applicant.trim() || !formData.expiryDate) return
    const fee = formData.category === 'Tatkal' ? 3500 : 1500
    const payload = { ...formData, fee }

    if (modalMode === 'add') {
      const newRenewal = {
        id: Date.now(),
        appId: `REN-${30026 + renewals.length + 1}`,
        submittedDate: new Date().toISOString().split('T')[0],
        ...payload,
      }
      setRenewals((prev) => [newRenewal, ...prev])
    } else if (modalMode === 'edit' && activeRenewal) {
      setRenewals((prev) => prev.map((r) => (r.id === activeRenewal.id ? { ...r, ...payload } : r)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setRenewals((prev) => prev.filter((r) => r.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const statusBadge = (status) => {
    const map = {
      'Issued': 'bg-green-100 text-green-600',
      'Pending': 'bg-gray-100 text-gray-600',
      'Under Review': 'bg-orange-100 text-orange-600',
    }
    return map[status] || 'bg-gray-100 text-gray-500'
  }

  const urgencyBadge = (urgency) => {
    const map = {
      expired: { label: 'Expired', color: 'bg-red-100 text-red-700' },
      urgent: { label: 'Urgent', color: 'bg-red-50 text-red-600' },
      soon: { label: 'Expiring Soon', color: 'bg-orange-50 text-orange-600' },
      normal: { label: 'Valid', color: 'bg-green-50 text-green-600' },
    }
    return map[urgency]
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Renewal Requests</h1>
        
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> New Renewal Request
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><RefreshCw size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Requests</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalRenewals}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-red-500 text-white p-1.5 rounded-md shrink-0"><AlertTriangle size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Urgent (≤30 days)</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{urgentCount}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Issued</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{issuedCount}</p>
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
              placeholder="Applicant or App ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <CustomSelect
            label="Urgency"
            value={urgencyFilter}
            onChange={setUrgencyFilter}
            placeholder="All"
            options={[
              { value: '', label: 'All' },
              { value: 'expired', label: 'Expired' },
              { value: 'urgent', label: 'Urgent (≤30 days)' },
              { value: 'soon', label: 'Expiring Soon (≤90 days)' },
              { value: 'normal', label: 'Valid' },
            ]}
          />
        </div>
      </div>

      {/* Renewal Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
        {filteredRenewals.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No renewal requests found</p>
        )}
        {filteredRenewals.map((r) => {
          const days = daysUntilExpiry(r.expiryDate)
          const urgency = urgencyLevel(days)
          const uBadge = urgencyBadge(urgency)
          return (
            <div key={r.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-3 gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{r.applicant}</p>
                    <p className="text-[10px] sm:text-[11px] text-gray-400 truncate">{r.appId} · Passport: {r.oldPassportNo}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 ${statusBadge(r.status)}`}>
                    {r.status}
                  </span>
                </div>

                <div className={`rounded-lg p-3 mb-3 ${uBadge.color}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-medium truncate">
                      <Calendar size={12} className="shrink-0" /> Expires: {formatDate(r.expiryDate)}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/60 shrink-0">
                      {uBadge.label}
                    </span>
                  </div>
                  {days >= 0 && (
                    <p className="text-[10px] sm:text-[11px] mt-1 opacity-80">{days} days remaining</p>
                  )}
                  {days < 0 && (
                    <p className="text-[10px] sm:text-[11px] mt-1 opacity-80">Expired {Math.abs(days)} days ago</p>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
                  <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{r.category}</span>
                  <span className="font-semibold text-gray-800">₹{r.fee}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-50 text-gray-500">
                <span className="text-[10px] sm:text-[11px] text-gray-400">Submitted {formatDate(r.submittedDate)}</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => openView(r)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                    <Eye size={15} />
                  </button>
                  <button onClick={() => openEdit(r)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => confirmDelete(r.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeRenewal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Renewal Request Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Application ID" value={activeRenewal.appId} />
              <Row label="Applicant Name" value={activeRenewal.applicant} />
              <Row label="Old Passport No." value={activeRenewal.oldPassportNo} />
              <Row label="Expiry Date" value={formatDate(activeRenewal.expiryDate)} />
              <Row label="Days Remaining" value={daysUntilExpiry(activeRenewal.expiryDate)} />
              <Row label="Category" value={activeRenewal.category} />
              <Row label="Fee" value={`₹${activeRenewal.fee}`} />
              <Row label="Submitted Date" value={formatDate(activeRenewal.submittedDate)} />
              <Row label="Status" value={activeRenewal.status} />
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
              {modalMode === 'add' ? 'New Renewal Request' : 'Edit Renewal Request'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2">
                <Field label="Applicant Name *" value={formData.applicant} onChange={(v) => handleFormChange('applicant', v)} />
              </div>
              <Field label="Old Passport Number *" value={formData.oldPassportNo} onChange={(v) => handleFormChange('oldPassportNo', v)} />
              <Field label="Passport Expiry Date *" type="date" value={formData.expiryDate} onChange={(v) => handleFormChange('expiryDate', v)} />
              
              <CustomSelect
                label="Category"
                value={formData.category}
                onChange={(val) => handleFormChange('category', val)}
                options={categoryOptions.map((c) => ({ value: c, label: c }))}
              />

              <CustomSelect
                label="Status"
                value={formData.status}
                onChange={(val) => handleFormChange('status', val)}
                options={statusOptions.map((s) => ({ value: s, label: s }))}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Submit Request' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Renewal Request?</h3>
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

export default RenewalRequests