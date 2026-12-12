import { useState, useRef, useEffect } from 'react'
import {
  Waves, Landmark, Mountain, Ship, PawPrint, HandHeart,
  Tag, CheckCircle2, Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const iconOptions = {
  Waves: Waves, Landmark: Landmark, Mountain: Mountain,
  Ship: Ship, PawPrint: PawPrint, HandHeart: HandHeart,
}

const categoryColors = [
  'bg-blue-50 text-blue-600', 'bg-orange-50 text-orange-600', 'bg-green-50 text-green-600',
  'bg-purple-50 text-purple-600', 'bg-pink-50 text-pink-600', 'bg-teal-50 text-teal-600',
]

const initialCategories = [
  { id: 1, name: 'Beach', icon: 'Waves', description: 'Coastal getaways with sun, sand and sea', packageCount: 24, status: 'Active' },
  { id: 2, name: 'Heritage', icon: 'Landmark', description: 'Historical forts, palaces and cultural tours', packageCount: 18, status: 'Active' },
  { id: 3, name: 'Hills', icon: 'Mountain', description: 'Mountain retreats and hill station escapes', packageCount: 31, status: 'Active' },
  { id: 4, name: 'Backwaters', icon: 'Ship', description: 'Houseboat cruises and serene waterways', packageCount: 12, status: 'Active' },
  { id: 5, name: 'Wildlife', icon: 'PawPrint', description: 'Safari tours and national park experiences', packageCount: 9, status: 'Active' },
  { id: 6, name: 'Pilgrimage', icon: 'HandHeart', description: 'Spiritual and religious travel packages', packageCount: 15, status: 'Inactive' },
]

const emptyForm = { name: '', icon: 'Waves', description: '', status: 'Active' }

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

function PackageCategories() {
  const [categories, setCategories] = useState(initialCategories)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeCategory, setActiveCategory] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredCategories = categories.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? c.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalCategories = categories.length
  const activeCategories = categories.filter((c) => c.status === 'Active').length
  const totalPackagesCount = categories.reduce((sum, c) => sum + c.packageCount, 0)

  const openView = (c) => { setActiveCategory(c); setModalMode('view') }
  const openEdit = (c) => { setActiveCategory(c); setFormData({ ...c }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveCategory(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.name.trim()) return

    if (modalMode === 'add') {
      setCategories((prev) => [{ id: Date.now(), packageCount: 0, ...formData }, ...prev])
    } else if (modalMode === 'edit' && activeCategory) {
      setCategories((prev) => prev.map((c) => (c.id === activeCategory.id ? { ...c, ...formData } : c)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setCategories((prev) => prev.filter((c) => c.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setCategories((prev) =>
      prev.map((c) => c.id === id ? { ...c, status: c.status === 'Active' ? 'Inactive' : 'Active' } : c)
    )
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Package Categories</h1>
          
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Category
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><Tag size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Categories</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalCategories}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Active</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeCategories}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Waves size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Packages</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalPackagesCount}</p>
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
              placeholder="Search category name..."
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

      {/* Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {filteredCategories.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No categories found</p>
        )}
        {filteredCategories.map((c, i) => {
          const Icon = iconOptions[c.icon] || Tag
          return (
            <div key={c.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-3 gap-2">
                  <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 ${categoryColors[i % categoryColors.length]}`}>
                    <Icon size={22} />
                  </div>
                  <button
                    onClick={() => toggleStatus(c.id)}
                    className={`px-2 py-0.5 rounded-full text-[9px] whitespace-nowrap shrink-0 cursor-pointer ${
                      c.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}
                  >
                    {c.status}
                  </button>
                </div>

                <p className="font-bold text-gray-800 text-sm sm:text-base">{c.name}</p>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{c.description}</p>
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50 text-gray-500">
                <span className="text-xs text-gray-500">
                  <strong className="text-gray-800">{c.packageCount}</strong> packages
                </span>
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
          )
        })}
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeCategory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center bg-blue-50 text-blue-600 shrink-0">
                {(() => {
                  const Icon = iconOptions[activeCategory.icon] || Tag
                  return <Icon size={22} />
                })()}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-gray-800 text-sm sm:text-base truncate">{activeCategory.name}</h3>
              </div>
            </div>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Description" value={activeCategory.description} />
              <Row label="Total Packages" value={activeCategory.packageCount} />
              <Row label="Status" value={activeCategory.status} />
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
              {modalMode === 'add' ? 'Add New Category' : 'Edit Category'}
            </h3>
            <div className="grid grid-cols-1 gap-3 text-xs sm:text-sm">
              <Field label="Category Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              <div>
                <label className="text-[11px] text-gray-500 font-medium">Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 text-xs sm:text-sm resize-none bg-white"
                />
              </div>
              <div>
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
              <div>
                <label className="text-[11px] text-gray-500 font-medium block mb-1">Icon</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {Object.entries(iconOptions).map(([key, Icon]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleFormChange('icon', key)}
                      className={`p-2.5 rounded-lg border transition cursor-pointer ${
                        formData.icon === key
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      <Icon size={18} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Add Category' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Category?</h3>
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

export default PackageCategories