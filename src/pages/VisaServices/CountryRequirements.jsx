import { useState, useRef, useEffect } from 'react'
import {
  Globe, FileText, Clock, CheckCircle2,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const initialCountries = [
  {
    id: 1, country: 'USA', flag: '🇺🇸', visaTypes: ['Tourist', 'Business', 'Student'],
    processingTime: '10-15 days', validity: '10 years', fee: 8500,
    requirements: ['Valid Passport (6+ months)', 'DS-160 Form', 'Photograph', 'Bank Statement (3 months)', 'Employment Letter'],
    status: 'Active'
  },
  {
    id: 2, country: 'UK', flag: '🇬🇧', visaTypes: ['Tourist', 'Business'],
    processingTime: '15-20 days', validity: '6 months', fee: 12000,
    requirements: ['Valid Passport', 'Application Form', 'Photograph', 'Bank Statement', 'Travel Itinerary', 'Hotel Booking'],
    status: 'Active'
  },
  {
    id: 3, country: 'Schengen', flag: '🇪🇺', visaTypes: ['Tourist', 'Business'],
    processingTime: '10-15 days', validity: '90 days', fee: 7200,
    requirements: ['Valid Passport', 'Application Form', 'Travel Insurance', 'Bank Statement', 'Flight Itinerary'],
    status: 'Active'
  },
  {
    id: 4, country: 'Dubai / UAE', flag: '🇦🇪', visaTypes: ['Tourist'],
    processingTime: '3-5 days', validity: '30/90 days', fee: 4500,
    requirements: ['Valid Passport', 'Photograph', 'Return Flight Ticket'],
    status: 'Active'
  },
  {
    id: 5, country: 'Canada', flag: '🇨🇦', visaTypes: ['Tourist', 'Student', 'Work'],
    processingTime: '20-30 days', validity: '10 years', fee: 15000,
    requirements: ['Valid Passport', 'Application Form', 'Bank Statement', 'Employment Letter', 'Travel History', 'Biometrics'],
    status: 'Active'
  },
  {
    id: 6, country: 'Australia', flag: '🇦🇺', visaTypes: ['Tourist', 'Business'],
    processingTime: '15-20 days', validity: '1 year', fee: 9800,
    requirements: ['Valid Passport', 'Application Form', 'Bank Statement', 'Photograph'],
    status: 'Inactive'
  },
]

const emptyForm = {
  country: '', flag: '🌍', visaTypesText: '', processingTime: '', validity: '', fee: '', requirementsText: '', status: 'Active'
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

function CountryRequirements() {
  const [countries, setCountries] = useState(initialCountries)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeCountry, setActiveCountry] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredCountries = countries.filter((c) => {
    const matchesSearch = c.country.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? c.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalCountries = countries.length
  const activeCountries = countries.filter((c) => c.status === 'Active').length
  const avgFee = countries.length > 0 ? Math.round(countries.reduce((sum, c) => sum + c.fee, 0) / countries.length) : 0

  const openView = (c) => { setActiveCountry(c); setModalMode('view') }
  const openEdit = (c) => {
    setActiveCountry(c)
    setFormData({
      country: c.country, flag: c.flag, visaTypesText: c.visaTypes.join(', '),
      processingTime: c.processingTime, validity: c.validity, fee: c.fee,
      requirementsText: c.requirements.join(', '), status: c.status,
    })
    setModalMode('edit')
  }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveCountry(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const handleSave = () => {
    if (!formData.country.trim()) return

    const payload = {
      country: formData.country,
      flag: formData.flag,
      visaTypes: formData.visaTypesText.split(',').map((s) => s.trim()).filter(Boolean),
      processingTime: formData.processingTime,
      validity: formData.validity,
      fee: Number(formData.fee) || 0,
      requirements: formData.requirementsText.split(',').map((s) => s.trim()).filter(Boolean),
      status: formData.status,
    }

    if (modalMode === 'add') {
      setCountries((prev) => [{ id: Date.now(), ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeCountry) {
      setCountries((prev) => prev.map((c) => (c.id === activeCountry.id ? { ...c, ...payload } : c)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setCountries((prev) => prev.filter((c) => c.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setCountries((prev) =>
      prev.map((c) => c.id === id ? { ...c, status: c.status === 'Active' ? 'Inactive' : 'Active' } : c)
    )
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Country Requirements</h1>
         
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Country
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><Globe size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Countries Covered</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalCountries}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Active</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeCountries}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Clock size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Avg Visa Fee</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">₹{avgFee}</p>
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
              placeholder="Search country..."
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

      {/* Country Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
        {filteredCountries.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No countries found</p>
        )}
        {filteredCountries.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-3 gap-2">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="text-2xl sm:text-3xl shrink-0">{c.flag}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-800 text-xs sm:text-sm truncate">{c.country}</p>
                  <p className="text-[10px] sm:text-[11px] text-gray-400 truncate">{c.visaTypes.join(', ')}</p>
                </div>
              </div>
              <button
                onClick={() => toggleStatus(c.id)}
                className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 cursor-pointer ${
                  c.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                }`}
              >
                {c.status}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center mb-3">
              <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                <p className="font-bold text-gray-800 text-xs">{c.processingTime}</p>
                <p className="text-[9px] text-gray-500">Processing</p>
              </div>
              <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                <p className="font-bold text-gray-800 text-xs">{c.validity}</p>
                <p className="text-[9px] text-gray-500">Validity</p>
              </div>
              <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                <p className="font-bold text-gray-800 text-xs">₹{c.fee}</p>
                <p className="text-[9px] text-gray-500">Fee</p>
              </div>
            </div>

            <div>
              <p className="text-[11px] text-gray-500 font-medium mb-1.5 flex items-center gap-1">
                <FileText size={11} className="shrink-0" /> Required Documents ({c.requirements.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {c.requirements.slice(0, 3).map((req) => (
                  <span key={req} className="bg-blue-50 text-blue-600 text-[10px] px-2 py-0.5 rounded-full">{req}</span>
                ))}
                {c.requirements.length > 3 && (
                  <span className="bg-gray-100 text-gray-500 text-[10px] px-2 py-0.5 rounded-full">+{c.requirements.length - 3} more</span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-1 mt-3 pt-2 border-t border-gray-50 text-gray-500">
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
        ))}
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeCountry && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">{activeCountry.flag}</span>
              <h3 className="font-semibold text-gray-800 text-base sm:text-lg truncate">{activeCountry.country}</h3>
            </div>
            <div className="space-y-2 text-xs sm:text-sm mb-4">
              <Row label="Visa Types" value={activeCountry.visaTypes.join(', ')} />
              <Row label="Processing Time" value={activeCountry.processingTime} />
              <Row label="Visa Validity" value={activeCountry.validity} />
              <Row label="Fee" value={`₹${activeCountry.fee}`} />
              <Row label="Status" value={activeCountry.status} />
            </div>
            <p className="text-xs font-semibold text-gray-600 mb-2">Required Documents</p>
            <ul className="space-y-1.5">
              {activeCountry.requirements.map((req, i) => (
                <li key={i} className="flex items-center gap-2 text-xs text-gray-600">
                  <CheckCircle2 size={13} className="text-green-500 shrink-0" /> {req}
                </li>
              ))}
            </ul>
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
              {modalMode === 'add' ? 'Add New Country' : 'Edit Country Requirements'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <Field label="Country Name *" value={formData.country} onChange={(v) => handleFormChange('country', v)} />
              <Field label="Flag Emoji" value={formData.flag} onChange={(v) => handleFormChange('flag', v)} />
              <div className="sm:col-span-2">
                <Field label="Visa Types (comma separated)" value={formData.visaTypesText} onChange={(v) => handleFormChange('visaTypesText', v)} />
              </div>
              <Field label="Processing Time" value={formData.processingTime} onChange={(v) => handleFormChange('processingTime', v)} />
              <Field label="Visa Validity" value={formData.validity} onChange={(v) => handleFormChange('validity', v)} />
              <Field label="Fee (₹)" type="number" value={formData.fee} onChange={(v) => handleFormChange('fee', v)} />
              
              <CustomSelect
                label="Status"
                value={formData.status}
                onChange={(val) => handleFormChange('status', val)}
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                ]}
              />

              <div className="sm:col-span-2">
                <label className="text-[11px] text-gray-500 font-medium">Required Documents (comma separated)</label>
                <textarea
                  rows={3}
                  value={formData.requirementsText}
                  onChange={(e) => handleFormChange('requirementsText', e.target.value)}
                  placeholder="Valid Passport, Photograph, Bank Statement..."
                  className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 text-xs sm:text-sm resize-none bg-white"
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Add Country' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Country?</h3>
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

export default CountryRequirements