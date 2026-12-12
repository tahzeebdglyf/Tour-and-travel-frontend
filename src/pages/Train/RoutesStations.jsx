import { useState, useRef, useEffect } from 'react'
import {
  Train, MapPin, Milestone, CheckCircle2,
  Search, Eye, Pencil, Trash2, Plus, X, Circle, ChevronDown
} from 'lucide-react'

const initialRoutes = [
  {
    id: 1, name: 'Delhi - Mumbai Route', fromCity: 'Delhi', toCity: 'Mumbai',
    distance: 1384,
    stations: [
      { code: 'NDLS', name: 'New Delhi', arrival: '—', departure: '04:30 PM' },
      { code: 'KOTA', name: 'Kota Junction', arrival: '09:45 PM', departure: '09:50 PM' },
      { code: 'RTM', name: 'Ratlam Junction', arrival: '12:20 AM', departure: '12:25 AM' },
      { code: 'BRC', name: 'Vadodara Junction', arrival: '05:10 AM', departure: '05:15 AM' },
      { code: 'BCT', name: 'Mumbai Central', arrival: '08:20 AM', departure: '—' },
    ],
    status: 'Active'
  },
  {
    id: 2, name: 'Delhi - Kolkata Route', fromCity: 'Delhi', toCity: 'Kolkata',
    distance: 1447,
    stations: [
      { code: 'NDLS', name: 'New Delhi', arrival: '—', departure: '04:50 PM' },
      { code: 'CNB', name: 'Kanpur Central', arrival: '10:35 PM', departure: '10:40 PM' },
      { code: 'MGS', name: 'Pt. Deen Dayal Upadhyaya Jn', arrival: '01:45 AM', departure: '01:50 AM' },
      { code: 'GAYA', name: 'Gaya Junction', arrival: '04:20 AM', departure: '04:25 AM' },
      { code: 'HWH', name: 'Howrah Junction', arrival: '09:55 AM', departure: '—' },
    ],
    status: 'Active'
  },
  {
    id: 3, name: 'Delhi - Lucknow Route', fromCity: 'Delhi', toCity: 'Lucknow',
    distance: 512,
    stations: [
      { code: 'NDLS', name: 'New Delhi', arrival: '—', departure: '06:10 AM' },
      { code: 'CNB', name: 'Kanpur Central', arrival: '10:30 AM', departure: '10:35 AM' },
      { code: 'LKO', name: 'Lucknow NR', arrival: '12:40 PM', departure: '—' },
    ],
    status: 'Active'
  },
  {
    id: 4, name: 'Delhi - Chennai Route', fromCity: 'Delhi', toCity: 'Chennai',
    distance: 2180,
    stations: [
      { code: 'NDLS', name: 'New Delhi', arrival: '—', departure: '10:30 PM' },
      { code: 'BPL', name: 'Bhopal Junction', arrival: '06:15 AM', departure: '06:20 AM' },
      { code: 'NGP', name: 'Nagpur Junction', arrival: '12:40 PM', departure: '12:50 PM' },
      { code: 'BZA', name: 'Vijayawada Junction', arrival: '06:30 AM', departure: '06:35 AM' },
      { code: 'MAS', name: 'Chennai Central', arrival: '09:15 AM', departure: '—' },
    ],
    status: 'Inactive'
  },
]

const emptyForm = { name: '', fromCity: '', toCity: '', distance: '', stationsText: '', status: 'Active' }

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

function RoutesStations() {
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
  const totalStations = routes.reduce((sum, r) => sum + r.stations.length, 0)
  const avgDistance = routes.length > 0 ? Math.round(routes.reduce((sum, r) => sum + Number(r.distance), 0) / routes.length) : 0

  const openView = (r) => { setActiveRoute(r); setModalMode('view') }
  const openEdit = (r) => {
    setActiveRoute(r)
    setFormData({
      name: r.name, fromCity: r.fromCity, toCity: r.toCity, distance: r.distance,
      stationsText: r.stations.map((s) => `${s.code}:${s.name}`).join(', '),
      status: r.status,
    })
    setModalMode('edit')
  }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveRoute(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.name.trim() || !formData.fromCity.trim() || !formData.toCity.trim()) return

    const stations = formData.stationsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => {
        const [code, name] = s.split(':').map((p) => p.trim())
        return { code: code || '', name: name || code || '', arrival: '—', departure: '—' }
      })

    const payload = {
      name: formData.name,
      fromCity: formData.fromCity,
      toCity: formData.toCity,
      distance: Number(formData.distance) || 0,
      stations: stations.length > 0 ? stations : (activeRoute?.stations || []),
      status: formData.status,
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Routes & Stations</h1>
         
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Route
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><Train size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Routes</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalRoutes}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Active Routes</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeRoutes}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><MapPin size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Stations</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalStations}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shrink-0"><Milestone size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Avg Distance</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{avgDistance} km</p>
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
              placeholder="Search route or city..."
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

      {/* Route Cards with visual station path */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
        {filteredRoutes.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No routes found</p>
        )}
        {filteredRoutes.map((r) => (
          <div key={r.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3 gap-2">
              <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{r.name}</p>
              <button
                onClick={() => toggleStatus(r.id)}
                className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap cursor-pointer ${
                  r.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                }`}
              >
                {r.status}
              </button>
            </div>

            {/* Visual station path */}
            <div className="flex items-center gap-1 mb-3 overflow-x-auto scrollbar-hide pb-2 pt-1">
              {r.stations.map((st, idx) => (
                <div key={idx} className="flex items-center gap-1 shrink-0">
                  <div className="flex flex-col items-center">
                    <Circle
                      size={idx === 0 || idx === r.stations.length - 1 ? 10 : 6}
                      className={idx === 0 || idx === r.stations.length - 1 ? 'text-blue-600 fill-blue-600' : 'text-gray-300 fill-gray-300'}
                    />
                    <span className="text-[9px] text-gray-500 mt-1 whitespace-nowrap">{st.code}</span>
                  </div>
                  {idx < r.stations.length - 1 && (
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
                <p className="font-bold text-gray-800 text-xs">{r.stations.length}</p>
                <p className="text-[9px] text-gray-500">Stations</p>
              </div>
              <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                <p className="font-bold text-gray-800 text-xs truncate">{r.fromCity.slice(0,3).toUpperCase()}→{r.toCity.slice(0,3).toUpperCase()}</p>
                <p className="text-[9px] text-gray-500">Route</p>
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

      {/* View Modal - full station table */}
      {modalMode === 'view' && activeRoute && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-0.5">{activeRoute.name}</h3>
            <p className="text-xs text-gray-400 mb-4">{activeRoute.fromCity} → {activeRoute.toCity} · {activeRoute.distance} km</p>

            <div className="overflow-x-auto scrollbar-hide">
              <table className="w-full text-xs min-w-[400px]">
                <thead>
                  <tr className="text-gray-400 text-left border-b">
                    <th className="pb-2 font-normal pr-3">Code</th>
                    <th className="pb-2 font-normal pr-3">Station</th>
                    <th className="pb-2 font-normal pr-3">Arrival</th>
                    <th className="pb-2 font-normal">Departure</th>
                  </tr>
                </thead>
                <tbody>
                  {activeRoute.stations.map((st, idx) => (
                    <tr key={idx} className="border-b last:border-0">
                      <td className="py-2.5 pr-3 font-semibold text-gray-800">{st.code}</td>
                      <td className="py-2.5 pr-3 text-gray-600">{st.name}</td>
                      <td className="py-2.5 pr-3 text-gray-600">{st.arrival}</td>
                      <td className="py-2.5 text-gray-600">{st.departure}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
              {modalMode === 'add' ? 'Add New Route' : 'Edit Route'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2">
                <Field label="Route Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              </div>
              <Field label="From City *" value={formData.fromCity} onChange={(v) => handleFormChange('fromCity', v)} />
              <Field label="To City *" value={formData.toCity} onChange={(v) => handleFormChange('toCity', v)} />
              <Field label="Distance (km)" type="number" value={formData.distance} onChange={(v) => handleFormChange('distance', v)} />
              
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

              <div className="sm:col-span-2">
                <Field
                  label="Stations (format: CODE:Name, comma separated e.g. NDLS:New Delhi, CNB:Kanpur Central)"
                  value={formData.stationsText}
                  onChange={(v) => handleFormChange('stationsText', v)}
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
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

export default RoutesStations