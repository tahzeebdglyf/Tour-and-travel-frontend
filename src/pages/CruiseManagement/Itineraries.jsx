import { useState, useRef, useEffect } from 'react'
import { MapPin, Clock, Pencil, Trash2, Plus, X, ChevronDown } from 'lucide-react'

const cruiseOptions = ['Cordelia Empress', 'Goa Weekender', 'Costa Serena', 'Genting Dream', 'Island Hopper']

const initialStops = [
  { id: 1, cruise: 'Cordelia Empress', day: 1, port: 'Mumbai', arrival: '', departure: '17:00', activity: 'Boarding and welcome dinner' },
  { id: 2, cruise: 'Cordelia Empress', day: 2, port: 'At Sea', arrival: '', departure: '', activity: 'Pool party and live shows' },
  { id: 3, cruise: 'Cordelia Empress', day: 3, port: 'Lakshadweep', arrival: '08:00', departure: '18:00', activity: 'Island tour and water sports' },
  { id: 4, cruise: 'Goa Weekender', day: 1, port: 'Mumbai', arrival: '', departure: '18:00', activity: 'Boarding' },
  { id: 5, cruise: 'Goa Weekender', day: 2, port: 'Goa', arrival: '09:00', departure: '19:00', activity: 'Shore excursion' },
]

const emptyForm = { day: '', port: '', arrival: '', departure: '', activity: '' }

const fields = [
  { key: 'day', label: 'Day Number *', type: 'number' },
  { key: 'port', label: 'Port / At Sea *' },
  { key: 'arrival', label: 'Arrival Time', type: 'time' },
  { key: 'departure', label: 'Departure Time', type: 'time' },
]

// Reusable Dropdown
function CustomSelect({ options, value, onChange, label }) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <label className="text-[11px] text-gray-500 font-medium block mb-1">{label}</label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between border rounded-lg px-2.5 py-2 text-xs sm:text-sm text-gray-700 bg-white hover:bg-gray-50 outline-none transition"
      >
        <span className="truncate">{value}</span>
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

function Itineraries() {
  const [stops, setStops] = useState(initialStops)
  const [selectedCruise, setSelectedCruise] = useState(cruiseOptions[0])
  const [modalMode, setModalMode] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [error, setError] = useState('')
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const cruiseStops = stops
    .filter((s) => s.cruise === selectedCruise)
    .sort((a, b) => a.day - b.day)

  const openAdd = () => {
    const nextDay = Math.max(0, ...cruiseStops.map((s) => s.day)) + 1
    setFormData({ ...emptyForm, day: nextDay })
    setError('')
    setModalMode('add')
  }
  const openEdit = (stop) => { setFormData({ ...stop }); setError(''); setModalMode('edit') }
  const closeModal = () => { setModalMode(null); setFormData(emptyForm); setError('') }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError('')
  }

  const handleSave = () => {
    const day = Number(formData.day)
    if (!Number.isInteger(day) || day <= 0) return setError('Enter a valid day number')
    if (!formData.port.trim()) return setError('Port is required')
    if (cruiseStops.some((s) => s.day === day && s.id !== formData.id)) return setError(`Day ${day} already exists`)

    if (modalMode === 'add') {
      setStops((prev) => [...prev, { ...formData, day, id: Date.now(), cruise: selectedCruise }])
    } else {
      setStops((prev) => prev.map((s) => (s.id === formData.id ? { ...formData, day } : s)))
    }
    closeModal()
  }

  const handleDelete = () => {
    setStops((prev) => prev.filter((s) => s.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">Cruise Itineraries</h1>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add Day
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="max-w-sm">
          <CustomSelect label="Cruise" value={selectedCruise} onChange={setSelectedCruise} options={cruiseOptions} />
        </div>
      </div>

      <div className="space-y-3">
        {cruiseStops.length === 0 && <p className="text-center text-gray-400 py-10 text-xs sm:text-sm">No itinerary added for this cruise</p>}
        {cruiseStops.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 flex items-start gap-3">
            <div className="bg-blue-600 text-white rounded-lg px-2.5 py-1.5 text-xs font-bold shrink-0">Day {s.day}</div>

            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-800 text-xs sm:text-sm flex items-center gap-1.5">
                <MapPin size={13} className="text-gray-400 shrink-0" /> {s.port}
              </p>
              {(s.arrival || s.departure) && (
                <p className="text-[11px] text-gray-500 flex items-center gap-1.5 mt-1">
                  <Clock size={12} className="text-gray-400 shrink-0" />
                  {[s.arrival && `Arrival ${s.arrival}`, s.departure && `Departure ${s.departure}`].filter(Boolean).join(' · ')}
                </p>
              )}
              {s.activity && <p className="text-xs text-gray-600 mt-1">{s.activity}</p>}
            </div>

            <div className="flex gap-1 text-gray-500 shrink-0">
              <button onClick={() => openEdit(s)} aria-label="Edit day" className="p-1 hover:bg-gray-100 rounded hover:text-green-600"><Pencil size={15} /></button>
              <button onClick={() => setDeleteConfirmId(s.id)} aria-label="Delete day" className="p-1 hover:bg-gray-100 rounded hover:text-red-600"><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
      </div>

      {modalMode && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">{modalMode === 'add' ? 'Add Day' : 'Edit Day'} · {selectedCruise}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              {fields.map(({ key, label, type = 'text' }) => (
                <div key={key}>
                  <label className="text-[11px] text-gray-500 font-medium">{label}</label>
                  <input
                    type={type}
                    value={formData[key]}
                    onChange={(e) => handleFormChange(key, e.target.value)}
                    className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 bg-white"
                  />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="text-[11px] text-gray-500 font-medium">Activity</label>
                <textarea
                  rows={2}
                  value={formData.activity}
                  onChange={(e) => handleFormChange('activity', e.target.value)}
                  className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 bg-white"
                />
              </div>
            </div>
            {error && <p className="text-red-500 text-[11px] mt-3">{error}</p>}
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">{modalMode === 'add' ? 'Add Day' : 'Save Changes'}</button>
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Day?</h3>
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

export default Itineraries