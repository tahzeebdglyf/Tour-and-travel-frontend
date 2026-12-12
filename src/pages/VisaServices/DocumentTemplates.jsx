import { useState, useRef, useEffect } from 'react'
import {
  FileText, FileCheck2, Download, CheckCircle2,
  Search, Eye, Pencil, Trash2, Plus, X, Upload, File, ChevronDown
} from 'lucide-react'

const initialTemplates = [
  {
    id: 1, name: 'DS-160 Application Form', country: 'USA', category: 'Application Form',
    fileType: 'PDF', fileSize: '245 KB', downloads: 342, lastUpdated: '2026-06-15', status: 'Active'
  },
  {
    id: 2, name: 'Cover Letter Template', country: 'UK', category: 'Cover Letter',
    fileType: 'DOCX', fileSize: '18 KB', downloads: 210, lastUpdated: '2026-05-20', status: 'Active'
  },
  {
    id: 3, name: 'Schengen Visa Application', country: 'Schengen', category: 'Application Form',
    fileType: 'PDF', fileSize: '312 KB', downloads: 189, lastUpdated: '2026-07-01', status: 'Active'
  },
  {
    id: 4, name: 'Travel Itinerary Template', country: 'All Countries', category: 'Itinerary',
    fileType: 'DOCX', fileSize: '22 KB', downloads: 456, lastUpdated: '2026-04-10', status: 'Active'
  },
  {
    id: 5, name: 'Invitation Letter Sample', country: 'Canada', category: 'Invitation Letter',
    fileType: 'DOCX', fileSize: '15 KB', downloads: 98, lastUpdated: '2026-03-22', status: 'Active'
  },
  {
    id: 6, name: 'Bank Statement Checklist', country: 'All Countries', category: 'Checklist',
    fileType: 'PDF', fileSize: '95 KB', downloads: 267, lastUpdated: '2026-02-14', status: 'Inactive'
  },
]

const categoryOptions = ['Application Form', 'Cover Letter', 'Itinerary', 'Invitation Letter', 'Checklist', 'Other']
const countryOptions = ['All Countries', 'USA', 'UK', 'Schengen', 'Dubai', 'Canada', 'Australia']

const emptyForm = { name: '', country: 'All Countries', category: 'Application Form', status: 'Active' }

const fileTypeColor = { PDF: 'bg-red-50 text-red-600', DOCX: 'bg-blue-50 text-blue-600', XLSX: 'bg-green-50 text-green-600' }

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

function DocumentTemplates() {
  const [templates, setTemplates] = useState(initialTemplates)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeTemplate, setActiveTemplate] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [selectedFile, setSelectedFile] = useState(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)
  const fileInputRef = useRef(null)

  const filteredTemplates = templates.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter ? t.category === categoryFilter : true
    return matchesSearch && matchesCategory
  })

  const totalTemplates = templates.length
  const activeTemplates = templates.filter((t) => t.status === 'Active').length
  const totalDownloads = templates.reduce((sum, t) => sum + t.downloads, 0)

  const openView = (t) => { setActiveTemplate(t); setModalMode('view') }
  const openEdit = (t) => { setActiveTemplate(t); setFormData({ name: t.name, country: t.country, category: t.category, status: t.status }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setSelectedFile(null); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveTemplate(null); setFormData(emptyForm); setSelectedFile(null) }

  const handleFormChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) setSelectedFile(file)
  }

  const handleSave = () => {
    if (!formData.name.trim()) return

    if (modalMode === 'add') {
      const ext = selectedFile ? selectedFile.name.split('.').pop().toUpperCase() : 'PDF'
      const sizeKB = selectedFile ? Math.round(selectedFile.size / 1024) : 0
      const newTemplate = {
        id: Date.now(),
        ...formData,
        fileType: ext,
        fileSize: sizeKB ? `${sizeKB} KB` : '—',
        downloads: 0,
        lastUpdated: new Date().toISOString().split('T')[0],
      }
      setTemplates((prev) => [newTemplate, ...prev])
    } else if (modalMode === 'edit' && activeTemplate) {
      setTemplates((prev) => prev.map((t) => (t.id === activeTemplate.id ? { ...t, ...formData } : t)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setTemplates((prev) => prev.filter((t) => t.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setTemplates((prev) =>
      prev.map((t) => t.id === id ? { ...t, status: t.status === 'Active' ? 'Inactive' : 'Active' } : t)
    )
  }

  const handleDownload = (t) => {
    setTemplates((prev) => prev.map((tt) => tt.id === t.id ? { ...tt, downloads: tt.downloads + 1 } : tt))
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Document Templates</h1>
         
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Upload Template
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><FileText size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Templates</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalTemplates}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Active</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeTemplates}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Download size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Downloads</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalDownloads}</p>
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
              placeholder="Search template name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <CustomSelect
            label="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            placeholder="All Categories"
            options={[
              { value: '', label: 'All Categories' },
              ...categoryOptions.map((c) => ({ value: c, label: c })),
            ]}
          />
        </div>
      </div>

      {/* Template Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {filteredTemplates.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No templates found</p>
        )}
        {filteredTemplates.map((t) => (
          <div key={t.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between mb-3 gap-2">
                <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center shrink-0 ${fileTypeColor[t.fileType] || 'bg-gray-50 text-gray-600'}`}>
                  <File size={20} />
                </div>
                <button
                  onClick={() => toggleStatus(t.id)}
                  className={`px-2 py-0.5 rounded-full text-[9px] whitespace-nowrap shrink-0 cursor-pointer ${
                    t.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}
                >
                  {t.status}
                </button>
              </div>

              <p className="font-semibold text-gray-800 text-xs sm:text-sm leading-snug">{t.name}</p>
              <p className="text-[10px] sm:text-[11px] text-gray-500 mt-1 truncate">{t.country} · {t.category}</p>

              <div className="flex items-center gap-2 mt-2 text-[10px] text-gray-400 flex-wrap">
                <span className={`px-1.5 py-0.5 rounded ${fileTypeColor[t.fileType] || 'bg-gray-50 text-gray-500'}`}>{t.fileType}</span>
                <span>{t.fileSize}</span>
                <span>·</span>
                <span>{t.downloads} downloads</span>
              </div>

              <p className="text-[10px] text-gray-400 mt-1">Updated {formatDate(t.lastUpdated)}</p>
            </div>

            <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50 text-gray-500">
              <button
                onClick={() => handleDownload(t)}
                className="flex items-center gap-1 text-xs text-blue-600 hover:underline font-medium cursor-pointer"
              >
                <Download size={12} className="shrink-0" /> Download
              </button>
              <div className="flex items-center gap-1">
                <button onClick={() => openView(t)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                  <Eye size={15} />
                </button>
                <button onClick={() => openEdit(t)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                  <Pencil size={15} />
                </button>
                <button onClick={() => confirmDelete(t.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeTemplate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center shrink-0 ${fileTypeColor[activeTemplate.fileType] || 'bg-gray-50 text-gray-600'}`}>
                <FileCheck2 size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-gray-800 text-sm sm:text-base truncate">{activeTemplate.name}</h3>
                <p className="text-xs text-gray-400 truncate">{activeTemplate.category}</p>
              </div>
            </div>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Applicable Country" value={activeTemplate.country} />
              <Row label="File Type" value={activeTemplate.fileType} />
              <Row label="File Size" value={activeTemplate.fileSize} />
              <Row label="Downloads" value={activeTemplate.downloads} />
              <Row label="Last Updated" value={formatDate(activeTemplate.lastUpdated)} />
              <Row label="Status" value={activeTemplate.status} />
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
              {modalMode === 'add' ? 'Upload New Template' : 'Edit Template'}
            </h3>

            {modalMode === 'add' && (
              <div className="mb-4">
                <label className="text-[11px] text-gray-500 font-medium block mb-1">Template File</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 rounded-lg p-4 sm:p-5 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition"
                >
                  <Upload size={20} className="mx-auto text-gray-400 mb-1.5" />
                  <p className="text-xs text-gray-600 truncate">
                    {selectedFile ? selectedFile.name : 'Click to select a file'}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">PDF, DOC, DOCX up to 10MB</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2">
                <Field label="Template Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              </div>
              <CustomSelect
                label="Applicable Country"
                value={formData.country}
                onChange={(val) => handleFormChange('country', val)}
                options={countryOptions.map((c) => ({ value: c, label: c }))}
              />
              <CustomSelect
                label="Category"
                value={formData.category}
                onChange={(val) => handleFormChange('category', val)}
                options={categoryOptions.map((c) => ({ value: c, label: c }))}
              />
              <div className="sm:col-span-2">
                <CustomSelect
                  label="Status"
                  value={formData.status}
                  onChange={(val) => handleFormChange('status', val)}
                  options={[
                    { value: 'Active', label: 'Active' },
                    { value: 'Inactive', label: 'Inactive' },
                  ]}
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Upload Template' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Template?</h3>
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

export default DocumentTemplates