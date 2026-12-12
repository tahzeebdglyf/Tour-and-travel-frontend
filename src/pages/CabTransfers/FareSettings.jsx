import { useState, useRef, useEffect } from 'react'
import {
  Car, CheckCircle2, IndianRupee, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const vehicleTypeOptions = ['Hatchback', 'Sedan', 'SUV', 'Luxury', 'Tempo Traveller', 'Mini Bus']
const statusOptions = ['Active', 'Inactive']

const initialFares = [
  { id: 1, vehicleType: 'Hatchback', baseFare: 300, perKmRate: 11, minKm: 8, waitingCharge: 100, nightCharge: 10, status: 'Active' },
  { id: 2, vehicleType: 'Sedan', baseFare: 500, perKmRate: 14, minKm: 10, waitingCharge: 150, nightCharge: 10, status: 'Active' },
  { id: 3, vehicleType: 'SUV', baseFare: 800, perKmRate: 18, minKm: 10, waitingCharge: 200, nightCharge: 15, status: 'Active' },
  { id: 4, vehicleType: 'Luxury', baseFare: 1500, perKmRate: 30, minKm: 10, waitingCharge: 350, nightCharge: 20, status: 'Inactive' },
]

const emptyForm = { vehicleType: '', baseFare: '', perKmRate: '', minKm: '', waitingCharge: '', nightCharge: '', status: 'Active' }

const numberFields = [
  { key: 'baseFare', label: 'Base Fare (₹) *', required: true },
  { key: 'perKmRate', label: 'Per KM Rate (₹) *', required: true },
  { key: 'minKm', label: 'Minimum KM' },
  { key: 'waitingCharge', label: 'Waiting Charge (₹/hour)' },
  { key: 'nightCharge', label: 'Night Charge (%)' },
]

// Reusable Dropdown
function CustomSelect({ options, value, onChange, placeholder = 'Select option', label }) {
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
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown size={14} className={`text-gray-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-[60] max-h-40 overflow-y-auto py-1 text-xs sm:text-sm">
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

function FareSettings() {
  const [fares, setFares] = useState(initialFares)
  const [modalMode, setModalMode] = useState(null)
  const [editId, setEditId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [error, setError] = useState('')
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  // Jis vehicle type ka fare ban chuka hai, wo dobara select nahi hoga
  const availableTypes = vehicleTypeOptions.filter(
    (type) => !fares.some((f) => f.vehicleType === type && f.id !== editId)
  )

  const activeFares = fares.filter((f) => f.status === 'Active')
  const avgPerKm = activeFares.length
    ? (activeFares.reduce((sum, f) => sum + f.perKmRate, 0) / activeFares.length).toFixed(1)
    : 0

  const statCards = [
    { icon: Car, label: 'Vehicle Types', value: fares.length, color: 'bg-blue-600' },
    { icon: CheckCircle2, label: 'Active Fares', value: activeFares.length, color: 'bg-green-500' },
    { icon: IndianRupee, label: 'Avg Per KM', value: `₹${avgPerKm}`, color: 'bg-orange-500' },
  ]

  const openAdd = () => { setEditId(null); setFormData(emptyForm); setError(''); setModalMode('add') }
  const openEdit = (fare) => { setEditId(fare.id); setFormData({ ...fare }); setError(''); setModalMode('edit') }
  const closeModal = () => { setModalMode(null); setEditId(null); setFormData(emptyForm); setError('') }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError('')
  }

  const handleSave = () => {
    if (!formData.vehicleType) return setError('Select a vehicle type')
    if (Number(formData.baseFare) <= 0) return setError('Enter a valid base fare')
    if (Number(formData.perKmRate) <= 0) return setError('Enter a valid per km rate')
    if (numberFields.some(({ key }) => Number(formData[key]) < 0)) return setError('Values cannot be negative')

    const payload = { ...formData }
    numberFields.forEach(({ key }) => { payload[key] = Number(payload[key]) || 0 })

    if (modalMode === 'add') {
      setFares((prev) => [...prev, { ...payload, id: Date.now() }])
    } else {
      setFares((prev) => prev.map((f) => (f.id === editId ? { ...f, ...payload } : f)))
    }
    closeModal()
  }

  const handleDelete = () => {
    setFares((prev) => prev.filter((f) => f.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">Fare Settings</h1>
        <button
          onClick={openAdd}
          disabled={fares.length >= vehicleTypeOptions.length}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Plus size={16} /> Add Fare
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className={`${stat.color} text-white p-1.5 rounded-md shrink-0`}><Icon size={13} /></div>
                <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">{stat.label}</p>
              </div>
              <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{stat.value}</p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
        {fares.length === 0 && <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No fares yet. Click Add Fare to create one.</p>}
        {fares.map((f) => (
          <div key={f.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition">
            <div className="flex items-center justify-between gap-2 mb-3">
              <p className="font-semibold text-gray-800 text-xs sm:text-sm flex items-center gap-2">
                <Car size={16} className="text-blue-600 shrink-0" /> {f.vehicleType}
              </p>
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${f.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>{f.status}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="bg-gray-50 rounded-lg py-2 text-center">
                <p className="font-bold text-gray-800 text-sm">₹{f.baseFare}</p>
                <p className="text-[10px] text-gray-500">Base Fare</p>
              </div>
              <div className="bg-gray-50 rounded-lg py-2 text-center">
                <p className="font-bold text-gray-800 text-sm">₹{f.perKmRate}</p>
                <p className="text-[10px] text-gray-500">Per KM</p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <Row label="Minimum KM" value={`${f.minKm} km`} />
              <Row label="Waiting Charge" value={`₹${f.waitingCharge}/hour`} />
              <Row label="Night Charge" value={`${f.nightCharge}%`} />
            </div>

            <div className="flex justify-end gap-1 mt-3 pt-2 border-t border-gray-50 text-gray-500">
              <button onClick={() => openEdit(f)} aria-label="Edit fare" className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                <Pencil size={15} />
              </button>
              <button onClick={() => setDeleteConfirmId(f.id)} aria-label="Delete fare" className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalMode && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">{modalMode === 'add' ? 'Add Fare' : 'Edit Fare'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <CustomSelect
                label="Vehicle Type *"
                value={formData.vehicleType}
                onChange={(val) => handleFormChange('vehicleType', val)}
                options={availableTypes}
              />
              <CustomSelect
                label="Status"
                value={formData.status}
                onChange={(val) => handleFormChange('status', val)}
                options={statusOptions}
              />
              {numberFields.map(({ key, label }) => (
                <div key={key}>
                  <label className="text-[11px] text-gray-500 font-medium">{label}</label>
                  <input
                    type="number"
                    min="0"
                    value={formData[key]}
                    onChange={(e) => handleFormChange(key, e.target.value)}
                    className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 text-xs sm:text-sm bg-white"
                  />
                </div>
              ))}
            </div>
            {error && <p className="text-red-500 text-[11px] mt-3">{error}</p>}
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">{modalMode === 'add' ? 'Add Fare' : 'Save Changes'}</button>
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Fare?</h3>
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
      <span className="font-medium text-gray-800">{value}</span>
    </div>
  )
}

export default FareSettings