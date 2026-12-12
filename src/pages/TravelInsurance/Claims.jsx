import { useState, useRef, useEffect } from 'react'
import {
  FileWarning, CheckCircle2, Clock, XCircle, IndianRupee,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const claimTypeOptions = ['Medical Expenses', 'Trip Cancellation', 'Baggage Loss', 'Flight Delay', 'Personal Accident', 'Passport Loss']
const statusOptions = ['Filed', 'Under Review', 'Approved', 'Rejected', 'Settled']
const tabs = ['All Claims', 'Filed', 'Under Review', 'Approved', 'Rejected', 'Settled']

const initialClaims = [
  { id: 1, claimId: 'CLM-80021', policyNo: 'TI-70011', holder: 'Rahul Sharma', claimType: 'Medical Expenses', claimAmount: 45000, approvedAmount: 42000, filedDate: '2026-08-06', status: 'Settled' },
  { id: 2, claimId: 'CLM-80022', policyNo: 'TI-70013', holder: 'Amit Verma', claimType: 'Baggage Loss', claimAmount: 15000, approvedAmount: 0, filedDate: '2026-08-12', status: 'Under Review' },
  { id: 3, claimId: 'CLM-80023', policyNo: 'TI-70014', holder: 'Neha Singh', claimType: 'Flight Delay', claimAmount: 5000, approvedAmount: 5000, filedDate: '2026-08-08', status: 'Approved' },
  { id: 4, claimId: 'CLM-80024', policyNo: 'TI-70016', holder: 'Kavita Rao', claimType: 'Trip Cancellation', claimAmount: 22000, approvedAmount: 0, filedDate: '2026-08-14', status: 'Filed' },
  { id: 5, claimId: 'CLM-80025', policyNo: 'TI-70012', holder: 'Priya Mehta', claimType: 'Personal Accident', claimAmount: 80000, approvedAmount: 0, filedDate: '2026-07-22', status: 'Rejected' },
  { id: 6, claimId: 'CLM-80026', policyNo: 'TI-70015', holder: 'Suresh Kumar', claimType: 'Medical Expenses', claimAmount: 30000, approvedAmount: 28000, filedDate: '2026-06-05', status: 'Settled' },
]

const emptyForm = { policyNo: '', holder: '', claimType: 'Medical Expenses', claimAmount: '', approvedAmount: '', status: 'Filed', reason: '' }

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

function Claims() {
  const [claims, setClaims] = useState(initialClaims)
  const [activeTab, setActiveTab] = useState('All Claims')
  const [searchTerm, setSearchTerm] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeClaim, setActiveClaim] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredClaims = claims.filter((c) => {
    if (activeTab !== 'All Claims' && c.status !== activeTab) return false
    if (searchTerm && !c.holder.toLowerCase().includes(searchTerm.toLowerCase()) && !c.claimId.toLowerCase().includes(searchTerm.toLowerCase())) return false
    return true
  })

  const totalClaims = claims.length
  const pendingClaims = claims.filter((c) => c.status === 'Filed' || c.status === 'Under Review').length
  const totalPayout = claims.filter((c) => c.status === 'Settled').reduce((sum, c) => sum + c.approvedAmount, 0)
  const rejectedClaims = claims.filter((c) => c.status === 'Rejected').length

  const openView = (c) => { setActiveClaim(c); setModalMode('view') }
  const openEdit = (c) => { setActiveClaim(c); setFormData({ ...c }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveClaim(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const handleSave = () => {
    if (!formData.holder.trim() || !formData.policyNo.trim()) return
    const payload = {
      ...formData,
      claimAmount: Number(formData.claimAmount) || 0,
      approvedAmount: Number(formData.approvedAmount) || 0,
    }

    if (modalMode === 'add') {
      const newClaim = { id: Date.now(), claimId: `CLM-${80026 + claims.length + 1}`, filedDate: new Date().toISOString().split('T')[0], ...payload }
      setClaims((prev) => [newClaim, ...prev])
    } else if (modalMode === 'edit' && activeClaim) {
      setClaims((prev) => prev.map((c) => (c.id === activeClaim.id ? { ...c, ...payload } : c)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setClaims((prev) => prev.filter((c) => c.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const statusBadge = (status) => {
    const map = {
      'Filed': 'bg-gray-100 text-gray-600',
      'Under Review': 'bg-orange-100 text-orange-600',
      'Approved': 'bg-blue-100 text-blue-600',
      'Rejected': 'bg-red-100 text-red-600',
      'Settled': 'bg-green-100 text-green-600',
    }
    return map[status] || 'bg-gray-100 text-gray-500'
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Insurance Claims</h1>
         
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> File New Claim
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><FileWarning size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Claims</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalClaims}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shrink-0"><Clock size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Pending</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{pendingClaims}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><IndianRupee size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Payout</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">₹{totalPayout.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-red-500 text-white p-1.5 rounded-md shrink-0"><XCircle size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Rejected</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{rejectedClaims}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <label className="text-[11px] text-gray-500 font-medium">Search</label>
        <div className="flex items-center gap-2 border rounded-lg px-2.5 py-2 mt-1 max-w-sm focus-within:border-blue-500 bg-white">
          <Search size={14} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Claim ID or holder name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="text-xs sm:text-sm w-full outline-none bg-transparent"
          />
        </div>
      </div>

      {/* Claim Cards */}
      <div className="space-y-3.5">
        <div className="flex items-center gap-3 text-xs overflow-x-auto scrollbar-hide pb-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-1.5 border-b-2 whitespace-nowrap transition cursor-pointer ${
                activeTab === tab ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-gray-500'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          {filteredClaims.length === 0 && (
            <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No claims found</p>
          )}
          {filteredClaims.map((c) => (
            <div key={c.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-3 gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{c.holder}</p>
                    <p className="text-[10px] sm:text-[11px] text-gray-400 truncate">{c.claimId} · Policy: {c.policyNo}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 ${statusBadge(c.status)}`}>
                    {c.status}
                  </span>
                </div>

                <div className="bg-gray-50 rounded-lg p-3 mb-3">
                  <p className="text-[11px] text-gray-500 mb-1 font-medium">{c.claimType}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[10px] text-gray-400">Claimed</p>
                      <p className="font-semibold text-gray-800 text-xs sm:text-sm">₹{c.claimAmount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400">Approved</p>
                      <p className="font-semibold text-xs sm:text-sm text-green-600">
                        {c.approvedAmount > 0 ? `₹${c.approvedAmount.toLocaleString()}` : '—'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-50 text-gray-500">
                <span className="text-[10px] sm:text-[11px] text-gray-400">Filed {formatDate(c.filedDate)}</span>
                <div className="flex items-center gap-1">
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
            </div>
          ))}
        </div>
      </div>

      {modalMode === 'view' && activeClaim && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Claim Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Claim ID" value={activeClaim.claimId} />
              <Row label="Policy No." value={activeClaim.policyNo} />
              <Row label="Holder" value={activeClaim.holder} />
              <Row label="Claim Type" value={activeClaim.claimType} />
              <Row label="Claimed Amount" value={`₹${activeClaim.claimAmount.toLocaleString()}`} />
              <Row label="Approved Amount" value={activeClaim.approvedAmount > 0 ? `₹${activeClaim.approvedAmount.toLocaleString()}` : 'Not yet approved'} />
              <Row label="Filed Date" value={formatDate(activeClaim.filedDate)} />
              <Row label="Status" value={activeClaim.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200 font-medium">Close</button>
          </div>
        </div>
      )}

      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">{modalMode === 'add' ? 'File New Claim' : 'Edit Claim'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <Field label="Policy No. *" value={formData.policyNo} onChange={(v) => handleFormChange('policyNo', v)} />
              <Field label="Policy Holder *" value={formData.holder} onChange={(v) => handleFormChange('holder', v)} />
              <CustomSelect
                label="Claim Type"
                value={formData.claimType}
                onChange={(val) => handleFormChange('claimType', val)}
                options={claimTypeOptions.map((t) => ({ value: t, label: t }))}
              />
              <Field label="Claimed Amount (₹)" type="number" value={formData.claimAmount} onChange={(v) => handleFormChange('claimAmount', v)} />
              <Field label="Approved Amount (₹)" type="number" value={formData.approvedAmount} onChange={(v) => handleFormChange('approvedAmount', v)} />
              <CustomSelect
                label="Status"
                value={formData.status}
                onChange={(val) => handleFormChange('status', val)}
                options={statusOptions.map((s) => ({ value: s, label: s }))}
              />
              <div className="sm:col-span-2">
                <label className="text-[11px] text-gray-500 font-medium">Reason / Notes</label>
                <textarea
                  rows={2}
                  value={formData.reason}
                  onChange={(e) => handleFormChange('reason', e.target.value)}
                  className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 text-xs sm:text-sm resize-none bg-white"
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">{modalMode === 'add' ? 'File Claim' : 'Save Changes'}</button>
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Claim?</h3>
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

export default Claims