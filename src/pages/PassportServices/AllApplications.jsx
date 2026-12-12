import { useState, useRef, useEffect } from 'react'
import {
  BookUser, FileCheck, Clock, XCircle, Users,
  Search, Eye, Pencil, Trash2, Plus, X,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, ChevronDown
} from 'lucide-react'

const statCardsBase = [
  { icon: FileCheck, label: 'Total Applications', color: 'bg-blue-600' },
  { icon: Clock, label: 'Pending Review', color: 'bg-orange-500' },
  { icon: Users, label: 'Issued (Month)', color: 'bg-green-500' },
  { icon: XCircle, label: 'Rejected', color: 'bg-red-500', negative: true },
]

const initialApplications = [
  { id: 1, appId: 'PSP-20134', applicant: 'Rahul Sharma', type: 'New Passport', category: 'Normal', submittedDate: '2026-07-15', processingTime: '30-45 days', fee: 1500, status: 'Issued' },
  { id: 2, appId: 'PSP-20135', applicant: 'Priya Mehta', type: 'Renewal', category: 'Tatkal', submittedDate: '2026-07-28', processingTime: '3-7 days', fee: 3500, status: 'Under Review' },
  { id: 3, appId: 'PSP-20136', applicant: 'Amit Verma', type: 'New Passport', category: 'Normal', submittedDate: '2026-08-01', processingTime: '30-45 days', fee: 1500, status: 'Pending' },
  { id: 4, appId: 'PSP-20137', applicant: 'Neha Singh', type: 'Renewal', category: 'Normal', submittedDate: '2026-07-20', processingTime: '30-45 days', fee: 1500, status: 'Issued' },
  { id: 5, appId: 'PSP-20138', applicant: 'Suresh Kumar', type: 'Damaged/Lost', category: 'Tatkal', submittedDate: '2026-07-10', processingTime: '3-7 days', fee: 4500, status: 'Rejected' },
  { id: 6, appId: 'PSP-20139', applicant: 'Kavita Rao', type: 'New Passport', category: 'Tatkal', submittedDate: '2026-08-02', processingTime: '3-7 days', fee: 3500, status: 'Under Review' },
  { id: 7, appId: 'PSP-20140', applicant: 'Vikram Joshi', type: 'Minor Passport', category: 'Normal', submittedDate: '2026-08-03', processingTime: '30-45 days', fee: 1000, status: 'Pending' },
  { id: 8, appId: 'PSP-20141', applicant: 'Anjali Gupta', type: 'Renewal', category: 'Normal', submittedDate: '2026-07-18', processingTime: '30-45 days', fee: 1500, status: 'Issued' },
]

const typeOptions = ['New Passport', 'Renewal', 'Damaged/Lost', 'Minor Passport']
const categoryOptions = ['Normal', 'Tatkal']
const statusOptions = ['Pending', 'Under Review', 'Issued', 'Rejected']
const tabs = ['All Applications', 'Pending', 'Under Review', 'Issued', 'Rejected']
const ROWS_PER_PAGE = 5

const emptyForm = { applicant: '', type: 'New Passport', category: 'Normal', processingTime: '', fee: '', status: 'Pending' }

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

function PassportAllApplications() {
  const [applications, setApplications] = useState(initialApplications)
  const [activeTab, setActiveTab] = useState('All Applications')
  const [filters, setFilters] = useState({ type: '', category: '', status: '' })
  const [appliedFilters, setAppliedFilters] = useState({ type: '', category: '', status: '' })
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [modalMode, setModalMode] = useState(null)
  const [activeApp, setActiveApp] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredApps = applications.filter((a) => {
    if (activeTab !== 'All Applications' && a.status !== activeTab) return false
    if (searchTerm && !a.applicant.toLowerCase().includes(searchTerm.toLowerCase()) && !a.appId.toLowerCase().includes(searchTerm.toLowerCase())) return false
    if (appliedFilters.type && a.type !== appliedFilters.type) return false
    if (appliedFilters.category && a.category !== appliedFilters.category) return false
    if (appliedFilters.status && a.status !== appliedFilters.status) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filteredApps.length / ROWS_PER_PAGE))
  const paginatedApps = filteredApps.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)

  const totalApplications = applications.length
  const pendingCount = applications.filter((a) => a.status === 'Pending' || a.status === 'Under Review').length
  const issuedCount = applications.filter((a) => a.status === 'Issued').length
  const rejectedCount = applications.filter((a) => a.status === 'Rejected').length

  const statCards = [
    { ...statCardsBase[0], value: totalApplications },
    { ...statCardsBase[1], value: pendingCount },
    { ...statCardsBase[2], value: issuedCount },
    { ...statCardsBase[3], value: rejectedCount },
  ]

  const handleSearch = () => { setAppliedFilters(filters); setCurrentPage(1) }
  const handleReset = () => {
    setFilters({ type: '', category: '', status: '' })
    setAppliedFilters({ type: '', category: '', status: '' })
    setSearchTerm('')
    setCurrentPage(1)
  }

  const openView = (a) => { setActiveApp(a); setModalMode('view') }
  const openEdit = (a) => { setActiveApp(a); setFormData({ ...a }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveApp(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const handleSave = () => {
    if (!formData.applicant.trim()) return
    const payload = { ...formData, fee: Number(formData.fee) || 0 }

    if (modalMode === 'add') {
      const newApp = {
        id: Date.now(),
        appId: `PSP-${20140 + applications.length + 1}`,
        submittedDate: new Date().toISOString().split('T')[0],
        ...payload,
      }
      setApplications((prev) => [newApp, ...prev])
    } else if (modalMode === 'edit' && activeApp) {
      setApplications((prev) => prev.map((a) => (a.id === activeApp.id ? { ...a, ...payload } : a)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setApplications((prev) => prev.filter((a) => a.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const statusBadge = (status) => {
    const map = {
      'Issued': 'bg-green-100 text-green-600',
      'Pending': 'bg-gray-100 text-gray-600',
      'Under Review': 'bg-orange-100 text-orange-600',
      'Rejected': 'bg-red-100 text-red-600',
    }
    return map[status] || 'bg-gray-100 text-gray-500'
  }

  const categoryBadge = (cat) => cat === 'Tatkal' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

  const handleExport = () => {
    const headers = ['App ID', 'Applicant', 'Type', 'Category', 'Submitted', 'Fee', 'Status']
    const rows = filteredApps.map((a) => [a.appId, a.applicant, a.type, a.category, a.submittedDate, a.fee, a.status])
    const csvContent = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'passport_applications_export.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Passport Applications</h1>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
            Dashboard <span className="mx-1">›</span> Passport Services <span className="mx-1">›</span> All Applications
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> New Application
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
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="text-[11px] text-gray-500 font-medium">Search</label>
            <div className="flex items-center gap-2 border rounded-lg px-2.5 py-2 mt-1 focus-within:border-blue-500 bg-white">
              <Search size={14} className="text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Applicant or App ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="text-xs sm:text-sm w-full outline-none bg-transparent"
              />
            </div>
          </div>
          <div>
            <CustomSelect
              label="Type"
              value={filters.type}
              onChange={(val) => setFilters({ ...filters, type: val })}
              placeholder="All Types"
              options={[
                { value: '', label: 'All Types' },
                ...typeOptions.map((t) => ({ value: t, label: t })),
              ]}
            />
          </div>
          <div>
            <CustomSelect
              label="Category"
              value={filters.category}
              onChange={(val) => setFilters({ ...filters, category: val })}
              placeholder="All Categories"
              options={[
                { value: '', label: 'All Categories' },
                ...categoryOptions.map((c) => ({ value: c, label: c })),
              ]}
            />
          </div>
          <div>
            <CustomSelect
              label="Status"
              value={filters.status}
              onChange={(val) => setFilters({ ...filters, status: val })}
              placeholder="All Status"
              options={[
                { value: '', label: 'All Status' },
                ...statusOptions.map((s) => ({ value: s, label: s })),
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

        {paginatedApps.length === 0 && <p className="text-center text-gray-400 py-6 text-xs sm:text-sm">No applications found</p>}
        {paginatedApps.map((a) => (
          <div key={a.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5">
            <div className="flex items-start justify-between mb-2 gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{a.applicant}</p>
                <p className="text-[10px] sm:text-[11px] text-gray-400 truncate">{a.appId} · {a.type}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 ${statusBadge(a.status)}`}>
                {a.status}
              </span>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${categoryBadge(a.category)}`}>{a.category}</span>
              <span className="text-xs font-semibold text-gray-800 ml-auto">₹{a.fee}</span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-gray-400">Submitted: {formatDate(a.submittedDate)}</p>
            <div className="flex justify-end gap-1 mt-3 pt-2 border-t border-gray-50 text-gray-500">
              <button onClick={() => openView(a)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                <Eye size={15} />
              </button>
              <button onClick={() => openEdit(a)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                <Pencil size={15} />
              </button>
              <button onClick={() => confirmDelete(a.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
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
          <table className="w-full text-xs sm:text-sm min-w-[700px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">App ID</th>
                <th className="pb-2 font-normal pr-3">Applicant</th>
                <th className="pb-2 font-normal pr-3">Type</th>
                <th className="pb-2 font-normal pr-3">Category</th>
                <th className="pb-2 font-normal pr-3">Submitted</th>
                <th className="pb-2 font-normal pr-3">Fee (₹)</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedApps.length === 0 && (
                <tr><td colSpan={8} className="text-center text-gray-400 py-6">No applications found</td></tr>
              )}
              {paginatedApps.map((a) => (
                <tr key={a.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-semibold text-gray-800 whitespace-nowrap">{a.appId}</td>
                  <td className="py-2.5 pr-3 text-gray-700 whitespace-nowrap">{a.applicant}</td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{a.type}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${categoryBadge(a.category)}`}>{a.category}</span>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{formatDate(a.submittedDate)}</td>
                  <td className="py-2.5 pr-3 font-medium text-gray-800 whitespace-nowrap">{a.fee}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${statusBadge(a.status)}`}>{a.status}</span>
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-1 text-gray-500">
                      <button onClick={() => openView(a)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                        <Eye size={15} />
                      </button>
                      <button onClick={() => openEdit(a)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => confirmDelete(a.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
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
            Showing {filteredApps.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ROWS_PER_PAGE, filteredApps.length)} of {filteredApps.length} entries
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
      {modalMode === 'view' && activeApp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Application Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Application ID" value={activeApp.appId} />
              <Row label="Applicant Name" value={activeApp.applicant} />
              <Row label="Application Type" value={activeApp.type} />
              <Row label="Category" value={activeApp.category} />
              <Row label="Submitted Date" value={formatDate(activeApp.submittedDate)} />
              <Row label="Processing Time" value={activeApp.processingTime} />
              <Row label="Fee" value={`₹${activeApp.fee}`} />
              <Row label="Status" value={activeApp.status} />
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
              {modalMode === 'add' ? 'New Passport Application' : 'Edit Application'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2">
                <Field label="Applicant Name *" value={formData.applicant} onChange={(v) => handleFormChange('applicant', v)} />
              </div>
              <CustomSelect
                label="Application Type"
                value={formData.type}
                onChange={(val) => handleFormChange('type', val)}
                options={typeOptions.map((t) => ({ value: t, label: t }))}
              />
              <CustomSelect
                label="Category"
                value={formData.category}
                onChange={(val) => handleFormChange('category', val)}
                options={categoryOptions.map((c) => ({ value: c, label: c }))}
              />
              <Field label="Processing Time (e.g. 30-45 days)" value={formData.processingTime} onChange={(v) => handleFormChange('processingTime', v)} />
              <Field label="Fee (₹)" type="number" value={formData.fee} onChange={(v) => handleFormChange('fee', v)} />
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
                {modalMode === 'add' ? 'Submit Application' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Application?</h3>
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

export default PassportAllApplications