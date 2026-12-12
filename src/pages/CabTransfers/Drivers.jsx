import { useState, useRef, useEffect } from 'react'
import {
  User, CheckCircle2, Star, Phone, Car, Award,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const initialDrivers = [
  { id: 1, name: 'Manoj Kumar', phone: '+91 98765 43210', license: 'DL-1420110012345', vehicleAssigned: 'Toyota Innova (DL 01 AB 1234)', totalTrips: 342, rating: 4.7, status: 'Available' },
  { id: 2, name: 'Rajesh Patil', phone: '+91 98123 45670', license: 'MH-1420115678901', vehicleAssigned: 'Mahindra XUV700 (MH 12 CD 5678)', totalTrips: 289, rating: 4.5, status: 'On Trip' },
  { id: 3, name: 'Sanjay Singh', phone: '+91 99887 65432', license: 'UP-1420119876543', vehicleAssigned: 'Maruti Swift Dzire (UP 32 EF 9012)', totalTrips: 156, rating: 4.3, status: 'Available' },
  { id: 4, name: 'Vikas Reddy', phone: '+91 91234 56780', license: 'KA-1420112345678', vehicleAssigned: 'Honda City (KA 05 GH 3456)', totalTrips: 421, rating: 4.8, status: 'On Trip' },
  { id: 5, name: 'Karthik Raja', phone: '+91 90000 12345', license: 'TN-1420117654321', vehicleAssigned: 'Toyota Fortuner (TN 22 IJ 7890)', totalTrips: 198, rating: 4.4, status: 'Off Duty' },
  { id: 6, name: 'Deepak Sharma', phone: '+91 98700 11223', license: 'RJ-1420113456789', vehicleAssigned: 'Maruti Ertiga (RJ 14 KL 2345)', totalTrips: 87, rating: 3.9, status: 'Inactive' },
]

const statusOptions = ['Available', 'On Trip', 'Off Duty', 'Inactive']
const emptyForm = { name: '', phone: '', license: '', vehicleAssigned: '', status: 'Available' }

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

function Drivers() {
  const [drivers, setDrivers] = useState(initialDrivers)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeDriver, setActiveDriver] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredDrivers = drivers.filter((d) => {
    const matchesSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase()) || d.phone.includes(searchTerm)
    const matchesStatus = statusFilter ? d.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalDrivers = drivers.length
  const availableDrivers = drivers.filter((d) => d.status === 'Available').length
  const avgRating = (drivers.reduce((sum, d) => sum + d.rating, 0) / drivers.length).toFixed(1)
  const totalTrips = drivers.reduce((sum, d) => sum + d.totalTrips, 0)

  const openView = (d) => { setActiveDriver(d); setModalMode('view') }
  const openEdit = (d) => { setActiveDriver(d); setFormData({ ...d }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveDriver(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const handleSave = () => {
    if (!formData.name.trim() || !formData.phone.trim()) return

    if (modalMode === 'add') {
      setDrivers((prev) => [{ id: Date.now(), totalTrips: 0, rating: 0, ...formData }, ...prev])
    } else if (modalMode === 'edit' && activeDriver) {
      setDrivers((prev) => prev.map((d) => (d.id === activeDriver.id ? { ...d, ...formData } : d)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setDrivers((prev) => prev.filter((d) => d.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const statusBadge = (status) => {
    const map = {
      'Available': 'bg-green-100 text-green-600',
      'On Trip': 'bg-blue-100 text-blue-600',
      'Off Duty': 'bg-orange-100 text-orange-600',
      'Inactive': 'bg-red-100 text-red-600',
    }
    return map[status] || 'bg-gray-100 text-gray-500'
  }

  const driverColors = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500', 'bg-teal-500', 'bg-indigo-500']
  const getColor = (name) => driverColors[name.length % driverColors.length]

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Drivers</h1>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
            Dashboard <span className="mx-1">›</span> Cab & Transfers <span className="mx-1">›</span> Drivers
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Driver
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><User size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Drivers</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalDrivers}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Available</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{availableDrivers}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shrink-0"><Star size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Avg Rating</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{avgRating}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Award size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Trips</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalTrips}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="text-[11px] text-gray-500 font-medium">Search</label>
          <div className="flex items-center gap-2 border rounded-lg px-2.5 py-2 mt-1 focus-within:border-blue-500 bg-white">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search driver name or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs sm:text-sm w-full outline-none bg-transparent"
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
              ...statusOptions.map((s) => ({ value: s, label: s })),
            ]}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
        {filteredDrivers.length === 0 && <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No drivers found</p>}
        {filteredDrivers.map((d) => (
          <div key={d.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3 gap-2">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full ${getColor(d.name)} text-white flex items-center justify-center font-bold text-xs sm:text-sm shrink-0`}>
                    {d.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{d.name}</p>
                    <span className="flex items-center gap-1 text-[10px] sm:text-[11px] text-gray-500">
                      <Star size={11} className="text-yellow-400 fill-yellow-400 shrink-0" /> {d.rating}
                    </span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 ${statusBadge(d.status)}`}>{d.status}</span>
              </div>

              <div className="space-y-1 text-xs text-gray-600 mb-3">
                <p className="flex items-center gap-1.5 truncate"><Phone size={12} className="text-gray-400 shrink-0" /> {d.phone}</p>
                <p className="flex items-center gap-1.5 truncate"><Car size={12} className="text-gray-400 shrink-0" /> <span className="truncate">{d.vehicleAssigned}</span></p>
              </div>

              <div className="bg-gray-50 rounded-lg py-2 text-center mb-3">
                <p className="font-bold text-gray-800 text-xs sm:text-sm">{d.totalTrips}</p>
                <p className="text-[9px] text-gray-500">Total Trips Completed</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1 pt-2 border-t border-gray-50 text-gray-500">
              <button onClick={() => openView(d)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                <Eye size={15} />
              </button>
              <button onClick={() => openEdit(d)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                <Pencil size={15} />
              </button>
              <button onClick={() => confirmDelete(d.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalMode === 'view' && activeDriver && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Driver Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Name" value={activeDriver.name} />
              <Row label="Phone" value={activeDriver.phone} />
              <Row label="License No." value={activeDriver.license} />
              <Row label="Vehicle Assigned" value={activeDriver.vehicleAssigned} />
              <Row label="Total Trips" value={activeDriver.totalTrips} />
              <Row label="Rating" value={`${activeDriver.rating} / 5`} />
              <Row label="Status" value={activeDriver.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200 font-medium">Close</button>
          </div>
        </div>
      )}

      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">{modalMode === 'add' ? 'Add New Driver' : 'Edit Driver'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2"><Field label="Driver Name *" value={formData.name} onChange={(v) => handleFormChange('name', v)} /></div>
              <Field label="Phone Number *" value={formData.phone} onChange={(v) => handleFormChange('phone', v)} />
              <Field label="License Number" value={formData.license} onChange={(v) => handleFormChange('license', v)} />
              <div className="sm:col-span-2"><Field label="Vehicle Assigned" value={formData.vehicleAssigned} onChange={(v) => handleFormChange('vehicleAssigned', v)} /></div>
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
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">{modalMode === 'add' ? 'Add Driver' : 'Save Changes'}</button>
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Driver?</h3>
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

export default Drivers