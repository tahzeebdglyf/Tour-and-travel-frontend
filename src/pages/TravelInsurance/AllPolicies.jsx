import { useState, useRef, useEffect } from 'react'
import {
  ShieldCheck, Users, IndianRupee, XCircle,
  Search, Eye, Pencil, Trash2, Plus, X,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, Plane, Heart, Briefcase, Luggage, ChevronDown
} from 'lucide-react'

const statCardsBase = [
  { icon: ShieldCheck, label: 'Total Policies', color: 'bg-blue-600' },
  { icon: Users, label: 'Active Policies', color: 'bg-green-500' },
  { icon: IndianRupee, label: 'Total Premium (Month)', color: 'bg-purple-600' },
  { icon: XCircle, label: 'Expired', color: 'bg-red-500', negative: true },
]

const initialPolicies = [
  { id: 1, policyId: 'INS-60011', holder: 'Rahul Sharma', planName: 'Global Explorer', provider: 'Tata AIG', coverage: 'International', sumInsured: 5000000, premium: 1450, startDate: '2026-08-01', endDate: '2026-08-15', status: 'Active' },
  { id: 2, policyId: 'INS-60012', holder: 'Priya Mehta', planName: 'Domestic Shield', provider: 'HDFC Ergo', coverage: 'Domestic', sumInsured: 500000, premium: 350, startDate: '2026-07-20', endDate: '2026-07-27', status: 'Expired' },
  { id: 3, policyId: 'INS-60013', holder: 'Amit Verma', planName: 'Family Traveller', provider: 'ICICI Lombard', coverage: 'International', sumInsured: 10000000, premium: 2800, startDate: '2026-08-10', endDate: '2026-08-25', status: 'Active' },
  { id: 4, policyId: 'INS-60014', holder: 'Neha Singh', planName: 'Senior Citizen Plan', provider: 'Bajaj Allianz', coverage: 'International', sumInsured: 3000000, premium: 3200, startDate: '2026-08-05', endDate: '2026-08-20', status: 'Active' },
  { id: 5, policyId: 'INS-60015', holder: 'Suresh Kumar', planName: 'Student Travel', provider: 'Tata AIG', coverage: 'International', sumInsured: 7500000, premium: 1950, startDate: '2026-06-15', endDate: '2027-06-14', status: 'Active' },
  { id: 6, policyId: 'INS-60016', holder: 'Kavita Rao', planName: 'Domestic Shield', provider: 'HDFC Ergo', coverage: 'Domestic', sumInsured: 500000, premium: 350, startDate: '2026-07-01', endDate: '2026-07-10', status: 'Cancelled' },
  { id: 7, policyId: 'INS-60017', holder: 'Vikram Joshi', planName: 'Adventure Sports', provider: 'ICICI Lombard', coverage: 'International', sumInsured: 8000000, premium: 4500, startDate: '2026-08-12', endDate: '2026-08-30', status: 'Active' },
  { id: 8, policyId: 'INS-60018', holder: 'Anjali Gupta', planName: 'Global Explorer', provider: 'Tata AIG', coverage: 'International', sumInsured: 5000000, premium: 1450, startDate: '2026-07-10', endDate: '2026-07-20', status: 'Expired' },
]

const providerOptions = ['Tata AIG', 'HDFC Ergo', 'ICICI Lombard', 'Bajaj Allianz']
const coverageOptions = ['Domestic', 'International']
const statusOptions = ['Active', 'Expired', 'Cancelled']
const tabs = ['All Policies', 'Active', 'Expired', 'Cancelled']
const ROWS_PER_PAGE = 5

const emptyForm = {
  holder: '', planName: '', provider: 'Tata AIG', coverage: 'International',
  sumInsured: '', premium: '', startDate: '', endDate: '', status: 'Active'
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

function AllPolicies() {
  const [policies, setPolicies] = useState(initialPolicies)
  const [activeTab, setActiveTab] = useState('All Policies')
  const [filters, setFilters] = useState({ provider: '', coverage: '' })
  const [appliedFilters, setAppliedFilters] = useState({ provider: '', coverage: '' })
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [modalMode, setModalMode] = useState(null)
  const [activePolicy, setActivePolicy] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredPolicies = policies.filter((p) => {
    if (activeTab !== 'All Policies' && p.status !== activeTab) return false
    if (searchTerm && !p.holder.toLowerCase().includes(searchTerm.toLowerCase()) && !p.policyId.toLowerCase().includes(searchTerm.toLowerCase())) return false
    if (appliedFilters.provider && p.provider !== appliedFilters.provider) return false
    if (appliedFilters.coverage && p.coverage !== appliedFilters.coverage) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filteredPolicies.length / ROWS_PER_PAGE))
  const paginatedPolicies = filteredPolicies.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)

  const totalPolicies = policies.length
  const activePolicies = policies.filter((p) => p.status === 'Active').length
  const totalPremium = policies.filter((p) => p.status !== 'Cancelled').reduce((sum, p) => sum + p.premium, 0)
  const expiredCount = policies.filter((p) => p.status === 'Expired').length

  const statCards = [
    { ...statCardsBase[0], value: totalPolicies },
    { ...statCardsBase[1], value: activePolicies },
    { ...statCardsBase[2], value: `₹${totalPremium.toLocaleString()}` },
    { ...statCardsBase[3], value: expiredCount },
  ]

  const handleSearch = () => { setAppliedFilters(filters); setCurrentPage(1) }
  const handleReset = () => {
    setFilters({ provider: '', coverage: '' })
    setAppliedFilters({ provider: '', coverage: '' })
    setSearchTerm('')
    setCurrentPage(1)
  }

  const openView = (p) => { setActivePolicy(p); setModalMode('view') }
  const openEdit = (p) => { setActivePolicy(p); setFormData({ ...p }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActivePolicy(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const handleSave = () => {
    if (!formData.holder.trim() || !formData.planName.trim()) return
    const payload = { ...formData, sumInsured: Number(formData.sumInsured) || 0, premium: Number(formData.premium) || 0 }

    if (modalMode === 'add') {
      const newPolicy = { id: Date.now(), policyId: `INS-${60018 + policies.length + 1}`, ...payload }
      setPolicies((prev) => [newPolicy, ...prev])
    } else if (modalMode === 'edit' && activePolicy) {
      setPolicies((prev) => prev.map((p) => (p.id === activePolicy.id ? { ...p, ...payload } : p)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setPolicies((prev) => prev.filter((p) => p.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const statusBadge = (status) => {
    const map = { 'Active': 'bg-green-100 text-green-600', 'Expired': 'bg-gray-100 text-gray-600', 'Cancelled': 'bg-red-100 text-red-600' }
    return map[status] || 'bg-gray-100 text-gray-500'
  }

  const coverageBadge = (cov) => cov === 'International' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

  const handleExport = () => {
    const headers = ['Policy ID', 'Holder', 'Plan', 'Provider', 'Coverage', 'Sum Insured', 'Premium', 'Start', 'End', 'Status']
    const rows = filteredPolicies.map((p) => [p.policyId, p.holder, p.planName, p.provider, p.coverage, p.sumInsured, p.premium, p.startDate, p.endDate, p.status])
    const csvContent = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'insurance_policies_export.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Travel Insurance Policies</h1>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
            Dashboard <span className="mx-1">›</span> Travel Insurance <span className="mx-1">›</span> All Policies
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> New Policy
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {statCards.map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className={`${stat.color} text-white p-1.5 rounded-md shrink-0`}>
                  <Icon size={13} />
                </div>
                <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">{stat.label}</p>
              </div>
              <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{stat.value}</p>
            </div>
          )
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="text-[11px] text-gray-500 font-medium">Search</label>
            <div className="flex items-center gap-2 border rounded-lg px-2.5 py-2 mt-1 focus-within:border-blue-500 bg-white">
              <Search size={14} className="text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Holder or Policy ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="text-xs sm:text-sm w-full outline-none bg-transparent"
              />
            </div>
          </div>
          <div>
            <CustomSelect
              label="Provider"
              value={filters.provider}
              onChange={(val) => setFilters({ ...filters, provider: val })}
              placeholder="All Providers"
              options={[
                { value: '', label: 'All Providers' },
                ...providerOptions.map((p) => ({ value: p, label: p })),
              ]}
            />
          </div>
          <div>
            <CustomSelect
              label="Coverage"
              value={filters.coverage}
              onChange={(val) => setFilters({ ...filters, coverage: val })}
              placeholder="All Coverage"
              options={[
                { value: '', label: 'All Coverage' },
                ...coverageOptions.map((c) => ({ value: c, label: c })),
              ]}
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row justify-end gap-2 mt-3">
          <button onClick={handleSearch} className="bg-blue-600 text-white text-xs px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-1 font-medium">
            <Search size={13} /> Search
          </button>
          <button onClick={handleReset} className="border text-gray-600 text-xs px-4 py-2 rounded-lg hover:bg-gray-50 transition">
            Reset
          </button>
        </div>
      </div>

      {/* MOBILE: Card list */}
      <div className="sm:hidden space-y-3">
        <div className="flex items-center gap-3 text-xs overflow-x-auto scrollbar-hide pb-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setCurrentPage(1) }}
              className={`pb-1.5 border-b-2 whitespace-nowrap transition ${
                activeTab === tab ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-gray-500'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {paginatedPolicies.length === 0 && <p className="text-center text-gray-400 py-6 text-xs sm:text-sm">No policies found</p>}
        {paginatedPolicies.map((p) => (
          <div key={p.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5">
            <div className="flex items-start justify-between mb-2 gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{p.holder}</p>
                <p className="text-[10px] sm:text-[11px] text-gray-400 truncate">{p.policyId} · {p.planName}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 ${statusBadge(p.status)}`}>
                {p.status}
              </span>
            </div>
            <div className="flex items-center gap-2 mb-2 text-xs">
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${coverageBadge(p.coverage)}`}>{p.coverage}</span>
              <span className="text-[10px] sm:text-[11px] text-gray-400 truncate">{p.provider}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span className="truncate mr-2">{formatDate(p.startDate)} - {formatDate(p.endDate)}</span>
              <span className="font-semibold text-gray-800 shrink-0">₹{p.premium}</span>
            </div>
            <div className="flex justify-end gap-1 mt-3 pt-2 border-t border-gray-50 text-gray-500">
              <button onClick={() => openView(p)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                <Eye size={15} />
              </button>
              <button onClick={() => openEdit(p)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                <Pencil size={15} />
              </button>
              <button onClick={() => confirmDelete(p.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP: Table */}
      <div className="hidden sm:block bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-4 text-xs">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setCurrentPage(1) }}
                className={`pb-1.5 border-b-2 transition ${
                  activeTab === tab ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <button onClick={handleExport} className="flex items-center gap-1 border text-xs text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition">
            <Download size={13} /> Export
          </button>
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs sm:text-sm min-w-[750px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">Policy ID</th>
                <th className="pb-2 font-normal pr-3">Holder</th>
                <th className="pb-2 font-normal pr-3">Plan</th>
                <th className="pb-2 font-normal pr-3">Provider</th>
                <th className="pb-2 font-normal pr-3">Coverage</th>
                <th className="pb-2 font-normal pr-3">Sum Insured</th>
                <th className="pb-2 font-normal pr-3">Premium (₹)</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPolicies.length === 0 && (
                <tr><td colSpan={9} className="text-center text-gray-400 py-6">No policies found</td></tr>
              )}
              {paginatedPolicies.map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-semibold text-gray-800 whitespace-nowrap">{p.policyId}</td>
                  <td className="py-2.5 pr-3 text-gray-700 whitespace-nowrap">{p.holder}</td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{p.planName}</td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{p.provider}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${coverageBadge(p.coverage)}`}>{p.coverage}</span>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">₹{(p.sumInsured / 100000).toFixed(0)}L</td>
                  <td className="py-2.5 pr-3 font-medium text-gray-800 whitespace-nowrap">{p.premium}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${statusBadge(p.status)}`}>{p.status}</span>
                  </td>
                  <td className="py-2.5 whitespace-nowrap">
                    <div className="flex items-center gap-1 text-gray-500">
                      <button onClick={() => openView(p)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                        <Eye size={15} />
                      </button>
                      <button onClick={() => openEdit(p)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => confirmDelete(p.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 text-xs text-gray-500">
          <p className="text-center sm:text-left">
            Showing {filteredPolicies.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ROWS_PER_PAGE, filteredPolicies.length)} of {filteredPolicies.length} entries
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"><ChevronsLeft size={14} /></button>
            <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"><ChevronLeft size={14} /></button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} onClick={() => setCurrentPage(page)} className={`w-7 h-7 rounded ${currentPage === page ? 'bg-blue-600 text-white' : 'border hover:bg-gray-50'}`}>
                {page}
              </button>
            ))}
            <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"><ChevronRight size={14} /></button>
            <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"><ChevronsRight size={14} /></button>
          </div>
        </div>
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activePolicy && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <ShieldCheck size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-gray-800 text-sm sm:text-base truncate">{activePolicy.planName}</h3>
                <p className="text-xs text-gray-400 truncate">{activePolicy.policyId}</p>
              </div>
            </div>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Policy Holder" value={activePolicy.holder} />
              <Row label="Insurance Provider" value={activePolicy.provider} />
              <Row label="Coverage Type" value={activePolicy.coverage} />
              <Row label="Sum Insured" value={`₹${activePolicy.sumInsured.toLocaleString()}`} />
              <Row label="Premium" value={`₹${activePolicy.premium}`} />
              <Row label="Policy Start" value={formatDate(activePolicy.startDate)} />
              <Row label="Policy End" value={formatDate(activePolicy.endDate)} />
              <Row label="Status" value={activePolicy.status} />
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
              {modalMode === 'add' ? 'New Insurance Policy' : 'Edit Policy'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2">
                <Field label="Policy Holder Name *" value={formData.holder} onChange={(v) => handleFormChange('holder', v)} />
              </div>
              <Field label="Plan Name *" value={formData.planName} onChange={(v) => handleFormChange('planName', v)} />
              <CustomSelect
                label="Provider"
                value={formData.provider}
                onChange={(val) => handleFormChange('provider', val)}
                options={providerOptions.map((p) => ({ value: p, label: p }))}
              />
              <CustomSelect
                label="Coverage Type"
                value={formData.coverage}
                onChange={(val) => handleFormChange('coverage', val)}
                options={coverageOptions.map((c) => ({ value: c, label: c }))}
              />
              <Field label="Sum Insured (₹)" type="number" value={formData.sumInsured} onChange={(v) => handleFormChange('sumInsured', v)} />
              <Field label="Premium (₹)" type="number" value={formData.premium} onChange={(v) => handleFormChange('premium', v)} />
              <Field label="Start Date" type="date" value={formData.startDate} onChange={(v) => handleFormChange('startDate', v)} />
              <Field label="End Date" type="date" value={formData.endDate} onChange={(v) => handleFormChange('endDate', v)} />
              <div className="sm:col-span-2">
                <CustomSelect
                  label="Status"
                  value={formData.status}
                  onChange={(val) => handleFormChange('status', val)}
                  options={statusOptions.map((s) => ({ value: s, label: s }))}
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Create Policy' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Policy?</h3>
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

export default AllPolicies