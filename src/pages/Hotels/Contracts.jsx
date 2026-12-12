import { useState, useRef, useEffect } from 'react'
import {
  FileText, CheckCircle2, AlertTriangle, Percent,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const initialContracts = [
  { id: 1, hotel: 'The Leela Palace', city: 'New Delhi', contractId: 'CNT-1001', commission: 15, startDate: '2026-01-01', endDate: '2026-12-31', paymentTerms: 'Net 30', status: 'Active' },
  { id: 2, hotel: 'Taj Lands End', city: 'Mumbai', contractId: 'CNT-1002', commission: 12, startDate: '2026-02-01', endDate: '2026-12-31', paymentTerms: 'Net 15', status: 'Active' },
  { id: 3, hotel: 'Radisson Blu Plaza', city: 'Delhi', contractId: 'CNT-1003', commission: 10, startDate: '2025-06-01', endDate: '2026-05-31', paymentTerms: 'Net 30', status: 'Expiring Soon' },
  { id: 4, hotel: 'Novotel Goa Resort', city: 'Goa', contractId: 'CNT-1004', commission: 18, startDate: '2026-01-01', endDate: '2026-12-31', paymentTerms: 'Net 45', status: 'Active' },
  { id: 5, hotel: 'ibis Bengaluru City', city: 'Bangalore', contractId: 'CNT-1005', commission: 8, startDate: '2025-03-01', endDate: '2026-02-28', paymentTerms: 'Net 15', status: 'Expired' },
  { id: 6, hotel: 'Hotel Grand Millennium', city: 'Dubai', contractId: 'CNT-1006', commission: 14, startDate: '2026-01-15', endDate: '2027-01-14', paymentTerms: 'Net 30', status: 'Active' },
  { id: 7, hotel: 'Marina Bay Sands', city: 'Singapore', contractId: 'CNT-1007', commission: 20, startDate: '2026-01-01', endDate: '2026-12-31', paymentTerms: 'Net 30', status: 'Active' },
  { id: 8, hotel: 'Fairfield by Marriott', city: 'Jakarta', contractId: 'CNT-1008', commission: 10, startDate: '2025-01-01', endDate: '2025-12-31', paymentTerms: 'Net 15', status: 'Expired' },
]

const paymentTermsOptions = ['Net 15', 'Net 30', 'Net 45', 'Net 60']
const emptyForm = {
  hotel: '', city: '', contractId: '', commission: '',
  startDate: '', endDate: '', paymentTerms: 'Net 30', status: 'Active'
}

// 🟢 Reusable Safe Dropdown (Screen Bounds ke Andar Rehta Hai)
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

function Contracts() {
  const [contracts, setContracts] = useState(initialContracts)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeContract, setActiveContract] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)
  const [formError, setFormError] = useState('')

  const filteredContracts = contracts.filter((c) => {
    const matchesSearch =
      c.hotel.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contractId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.city.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? c.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalContracts = contracts.length
  const activeContracts = contracts.filter((c) => c.status === 'Active').length
  const expiringContracts = contracts.filter((c) => c.status === 'Expiring Soon').length
  const avgCommission = contracts.length > 0 ? (contracts.reduce((sum, c) => sum + Number(c.commission), 0) / contracts.length).toFixed(1) : '0.0'

  const openView = (c) => { setActiveContract(c); setModalMode('view') }
  const openEdit = (c) => { setActiveContract(c); setFormData({ ...c }); setFormError(''); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setFormError(''); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveContract(null); setFormData(emptyForm); setFormError('') }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (formError) setFormError('')
  }

  const handleSave = () => {
    if (!formData.hotel.trim() || !formData.contractId.trim()) {
      setFormError('Hotel name and Contract ID are required')
      return
    }
    if (!formData.startDate || !formData.endDate) {
      setFormError('Start and End date are required')
      return
    }
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      setFormError('End date cannot be before start date')
      return
    }
    if (!formData.commission || Number(formData.commission) <= 0 || Number(formData.commission) > 100) {
      setFormError('Commission must be between 1 and 100')
      return
    }

    const payload = { ...formData, commission: Number(formData.commission) }

    if (modalMode === 'add') {
      setContracts((prev) => [{ id: Date.now(), ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeContract) {
      setContracts((prev) => prev.map((c) => (c.id === activeContract.id ? { ...c, ...payload } : c)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setContracts((prev) => prev.filter((c) => c.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const statusBadge = (status) => {
    const map = {
      'Active': 'bg-green-100 text-green-600',
      'Expiring Soon': 'bg-orange-100 text-orange-600',
      'Expired': 'bg-red-100 text-red-600',
    }
    return map[status] || 'bg-gray-100 text-gray-500'
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  return (
    <div className="space-y-4 sm:space-y-5 mt-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Hotel Contracts</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
        >
          <Plus size={16} /> Add Contract
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><FileText size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Total Contracts</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalContracts}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Active</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeContracts}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shrink-0"><AlertTriangle size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Expiring Soon</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{expiringContracts}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Percent size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Avg Commission</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{avgCommission}%</p>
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
              placeholder="Search hotel, contract ID, city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>

        <div className="w-full sm:w-48">
          <label className="text-[11px] text-gray-500">Status</label>
          <CustomSelect
            options={['Active', 'Expiring Soon', 'Expired']}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            placeholder="All Status"
          />
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs min-w-[650px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">Hotel</th>
                <th className="pb-2 font-normal pr-3">Contract ID</th>
                <th className="pb-2 font-normal pr-3">Commission</th>
                <th className="pb-2 font-normal pr-3">Start Date</th>
                <th className="pb-2 font-normal pr-3">End Date</th>
                <th className="pb-2 font-normal pr-3">Payment Terms</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredContracts.length === 0 && (
                <tr><td colSpan={8} className="text-center text-gray-400 py-6">No contracts found</td></tr>
              )}
              {filteredContracts.map((c) => (
                <tr key={c.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-gray-800">{c.hotel}</p>
                    <p className="text-[10px] text-gray-400">{c.city}</p>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600">{c.contractId}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{c.commission}%</td>
                  <td className="py-2.5 pr-3 text-gray-600">{formatDate(c.startDate)}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{formatDate(c.endDate)}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{c.paymentTerms}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${statusBadge(c.status)}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-1 text-gray-500">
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 mt-4">
          Showing {filteredContracts.length} of {contracts.length} contracts
        </p>
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeContract && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Contract Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Hotel" value={activeContract.hotel} />
              <Row label="City" value={activeContract.city} />
              <Row label="Contract ID" value={activeContract.contractId} />
              <Row label="Commission" value={`${activeContract.commission}%`} />
              <Row label="Start Date" value={formatDate(activeContract.startDate)} />
              <Row label="End Date" value={formatDate(activeContract.endDate)} />
              <Row label="Payment Terms" value={activeContract.paymentTerms} />
              <Row label="Status" value={activeContract.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Close</button>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">
              {modalMode === 'add' ? 'Add New Contract' : 'Edit Contract'}
            </h3>

            {formError && (
              <div className="bg-red-50 text-red-600 text-xs px-3 py-2 rounded-lg mb-3">{formError}</div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <Field label="Hotel Name *" value={formData.hotel} onChange={(v) => handleFormChange('hotel', v)} />
              <Field label="City" value={formData.city} onChange={(v) => handleFormChange('city', v)} />
              <Field label="Contract ID *" value={formData.contractId} onChange={(v) => handleFormChange('contractId', v)} />
              <Field label="Commission (%) *" type="number" value={formData.commission} onChange={(v) => handleFormChange('commission', v)} />
              <Field label="Start Date *" type="date" value={formData.startDate} onChange={(v) => handleFormChange('startDate', v)} />
              <Field label="End Date *" type="date" value={formData.endDate} onChange={(v) => handleFormChange('endDate', v)} />
              
              <div>
                <label className="text-[11px] text-gray-500">Payment Terms</label>
                <CustomSelect
                  options={paymentTermsOptions}
                  value={formData.paymentTerms}
                  onChange={(val) => handleFormChange('paymentTerms', val)}
                />
              </div>

              <div>
                <label className="text-[11px] text-gray-500">Status</label>
                <CustomSelect
                  options={['Active', 'Expiring Soon', 'Expired']}
                  value={formData.status}
                  onChange={(val) => handleFormChange('status', val)}
                />
              </div>
            </div>

            <div className="flex gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700">
                {modalMode === 'add' ? 'Add Contract' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Contract?</h3>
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
        className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 text-xs sm:text-sm bg-white"
      />
    </div>
  )
}

export default Contracts