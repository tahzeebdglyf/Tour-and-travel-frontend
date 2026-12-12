import { useState, useRef, useEffect } from 'react'
import {
  Route as RouteIcon, MapPin, Milestone, CheckCircle2,
  Search, Eye, Pencil, Trash2, Plus, X, ArrowRight, Circle, ChevronDown
} from 'lucide-react'

const initialRoutes = [
  { id: 1, name: 'Delhi - Jaipur Route', fromCity: 'Delhi', toCity: 'Jaipur', distance: 280, stops: ['Delhi', 'Gurugram', 'Behror', 'Kotputli', 'Jaipur'], estTime: '5h 30m', status: 'Active' },
  { id: 2, name: 'Mumbai - Pune Route', fromCity: 'Mumbai', toCity: 'Pune', distance: 150, stops: ['Mumbai', 'Panvel', 'Lonavala', 'Pune'], estTime: '3h 15m', status: 'Active' },
  { id: 3, name: 'Bangalore - Chennai Route', fromCity: 'Bangalore', toCity: 'Chennai', distance: 350, stops: ['Bangalore', 'Vellore', 'Kanchipuram', 'Chennai'], estTime: '6h 45m', status: 'Active' },
  { id: 4, name: 'Delhi - Chandigarh Route', fromCity: 'Delhi', toCity: 'Chandigarh', distance: 245, stops: ['Delhi', 'Karnal', 'Ambala', 'Chandigarh'], estTime: '4h 00m', status: 'Active' },
  { id: 5, name: 'Hyderabad - Vizag Route', fromCity: 'Hyderabad', toCity: 'Vizag', distance: 620, stops: ['Hyderabad', 'Warangal', 'Vijayawada', 'Rajahmundry', 'Vizag'], estTime: '9h 30m', status: 'Inactive' },
  { id: 6, name: 'Ahmedabad - Udaipur Route', fromCity: 'Ahmedabad', toCity: 'Udaipur', distance: 260, stops: ['Ahmedabad', 'Himatnagar', 'Udaipur'], estTime: '5h 00m', status: 'Active' },
]

const emptyForm = {
  name: '', fromCity: '', toCity: '', distance: '', stops: '', estTime: '', status: 'Active'
}

// 🟢 Reusable Dropdown (Screen-Bounds Safe)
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

function Routes() {
  const [routes, setRoutes] = useState(initialRoutes)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeRoute, setActiveRoute] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredRoutes = routes.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.fromCity.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.toCity.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? r.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalRoutes = routes.length
  const activeRoutes = routes.filter((r) => r.status === 'Active').length
  const avgDistance = routes.length > 0 ? Math.round(routes.reduce((sum, r) => sum + Number(r.distance), 0) / routes.length) : 0
  const totalStops = routes.reduce((sum, r) => sum + r.stops.length, 0)

  const openView = (r) => { setActiveRoute(r); setModalMode('view') }
  const openEdit = (r) => {
    setActiveRoute(r)
    setFormData({ ...r, stops: r.stops.join(', ') })
    setModalMode('edit')
  }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveRoute(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.name.trim() || !formData.fromCity.trim() || !formData.toCity.trim()) return

    const payload = {
      ...formData,
      distance: Number(formData.distance) || 0,
      stops: typeof formData.stops === 'string'
        ? formData.stops.split(',').map((s) => s.trim()).filter(Boolean)
        : formData.stops,
    }

    if (modalMode === 'add') {
      setRoutes((prev) => [{ id: Date.now(), ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeRoute) {
      setRoutes((prev) => prev.map((r) => (r.id === activeRoute.id ? { ...r, ...payload } : r)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setRoutes((prev) => prev.filter((r) => r.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setRoutes((prev) =>
      prev.map((r) => r.id === id ? { ...r, status: r.status === 'Active' ? 'Inactive' : 'Active' } : r)
    )
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Bus Routes</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
        >
          <Plus size={16} /> Add Route
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><RouteIcon size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Total Routes</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalRoutes}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Active Routes</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeRoutes}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Milestone size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Avg Distance</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{avgDistance} km</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shrink-0"><MapPin size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Total Stops</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalStops}</p>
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
              placeholder="Search route name or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>

        <div className="w-full sm:w-48">
          <label className="text-[11px] text-gray-500">Status</label>
          <CustomSelect
            options={['Active', 'Inactive']}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            placeholder="All Status"
          />
        </div>
      </div>

      {/* Route Cards with visual path */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
        {filteredRoutes.length === 0 && (
          <p className="col-span-full text-center text-gray-400 text-xs sm:text-sm py-10">No routes found</p>
        )}
        {filteredRoutes.map((r) => (
          <div key={r.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-gray-800 text-xs sm:text-sm">{r.name}</p>
              <button
                onClick={() => toggleStatus(r.id)}
                className={`px-2 py-0.5 rounded-full text-[10px] cursor-pointer ${
                  r.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                }`}
              >
                {r.status}
              </button>
            </div>

            {/* Visual route path */}
            <div className="flex items-center gap-1 mb-3 overflow-x-auto scrollbar-hide pb-2 pt-1">
              {r.stops.map((stop, idx) => (
                <div key={idx} className="flex items-center gap-1 shrink-0">
                  <div className="flex flex-col items-center">
                    <Circle
                      size={idx === 0 || idx === r.stops.length - 1 ? 10 : 6}
                      className={idx === 0 || idx === r.stops.length - 1 ? 'text-blue-600 fill-blue-600' : 'text-gray-300 fill-gray-300'}
                    />
                    <span className="text-[9px] text-gray-500 mt-1 whitespace-nowrap">{stop}</span>
                  </div>
                  {idx < r.stops.length - 1 && (
                    <div className="w-5 sm:w-6 h-0.5 bg-gray-200 mb-3.5"></div>
                  )}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 text-center mb-3">
              <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                <p className="font-bold text-gray-800 text-xs">{r.distance} km</p>
                <p className="text-[9px] text-gray-500">Distance</p>
              </div>
              <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                <p className="font-bold text-gray-800 text-xs">{r.estTime}</p>
                <p className="text-[9px] text-gray-500">Est. Time</p>
              </div>
              <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                <p className="font-bold text-gray-800 text-xs">{r.stops.length}</p>
                <p className="text-[9px] text-gray-500">Stops</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1 pt-2 border-t border-gray-50 text-gray-500">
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
        ))}
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeRoute && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Route Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Route Name" value={activeRoute.name} />
              <Row label="From" value={activeRoute.fromCity} />
              <Row label="To" value={activeRoute.toCity} />
              <Row label="Distance" value={`${activeRoute.distance} km`} />
              <Row label="Estimated Time" value={activeRoute.estTime} />
              <Row label="Stops" value={activeRoute.stops.join(' → ')} />
              <Row label="Status" value={activeRoute.status} />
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
              {modalMode === 'add' ? 'Add New Route' : 'Edit Route'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2">
                <Field label="Route Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              </div>
              <Field label="From City *" value={formData.fromCity} onChange={(v) => handleFormChange('fromCity', v)} />
              <Field label="To City *" value={formData.toCity} onChange={(v) => handleFormChange('toCity', v)} />
              <Field label="Distance (km)" type="number" value={formData.distance} onChange={(v) => handleFormChange('distance', v)} />
              <Field label="Estimated Time (e.g. 5h 30m)" value={formData.estTime} onChange={(v) => handleFormChange('estTime', v)} />
              <div className="sm:col-span-2">
                <Field
                  label="Stops (comma separated, e.g. Delhi, Gurugram, Jaipur)"
                  value={formData.stops}
                  onChange={(v) => handleFormChange('stops', v)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[11px] text-gray-500">Status</label>
                <CustomSelect
                  options={['Active', 'Inactive']}
                  value={formData.status}
                  onChange={(val) => handleFormChange('status', val)}
                />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700">
                {modalMode === 'add' ? 'Add Route' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Route?</h3>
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
      <span className="font-medium text-gray-800 text-right ml-2">{value}</span>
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

export default Routes