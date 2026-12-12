import { useState, useRef, useEffect } from 'react'
import { Bus, MapPin, Building2, Clock, IndianRupee, Sofa, CheckCircle2, X, Wifi, Zap, Snowflake, Tv, ChevronDown } from 'lucide-react'

const busTypeOptions = ['AC Sleeper', 'AC Seater', 'Non-AC Sleeper', 'Non-AC Seater']
const amenityIcons = { WiFi: Wifi, Charging: Zap, AC: Snowflake, TV: Tv }

const emptyForm = {
  fromCity: '',
  toCity: '',
  operator: '',
  busType: 'AC Seater',
  duration: '',
  totalSeats: '',
  fare: '',
  amenities: [],
  status: 'Active',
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
        className="w-full flex items-center justify-between mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm text-gray-700 bg-white hover:bg-gray-50 focus:border-blue-500 outline-none transition"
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

function AddBusRoute() {
  const [formData, setFormData] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [showSuccess, setShowSuccess] = useState(false)

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const toggleAmenity = (amenity) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.fromCity.trim()) newErrors.fromCity = 'From city is required'
    if (!formData.toCity.trim()) newErrors.toCity = 'To city is required'
    if (!formData.operator.trim()) newErrors.operator = 'Operator name is required'
    if (!formData.duration.trim()) newErrors.duration = 'Duration is required'
    if (!formData.totalSeats || Number(formData.totalSeats) <= 0) newErrors.totalSeats = 'Enter a valid seat count'
    if (!formData.fare || Number(formData.fare) <= 0) newErrors.fare = 'Enter a valid fare amount'
    if (
      formData.fromCity.trim().toLowerCase() === formData.toCity.trim().toLowerCase() &&
      formData.fromCity.trim()
    ) {
      newErrors.toCity = 'From and To city cannot be the same'
    }
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    console.log('New Bus Route Submitted:', {
      ...formData,
      route: `${formData.fromCity.slice(0, 3).toUpperCase()} → ${formData.toCity.slice(0, 3).toUpperCase()}`,
    })

    setShowSuccess(true)
    setFormData(emptyForm)
    setErrors({})

    setTimeout(() => setShowSuccess(false), 3000)
  }

  const handleReset = () => {
    setFormData(emptyForm)
    setErrors({})
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Add New Bus Route</h1>
        </div>
      </div>

      {/* Success Banner */}
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>Bus route added successfully! ✅</span>
          </div>
          <button onClick={() => setShowSuccess(false)} className="text-green-700 hover:text-green-900">
            <X size={16} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 space-y-5 sm:space-y-6">
        {/* Route Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <MapPin size={16} className="text-blue-600 shrink-0" /> Route Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500">From City *</label>
              <input
                type="text"
                placeholder="e.g. Delhi"
                value={formData.fromCity}
                onChange={(e) => handleChange('fromCity', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.fromCity ? 'border-red-400' : ''}`}
              />
              {errors.fromCity && <p className="text-red-500 text-[11px] mt-1">{errors.fromCity}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500">To City *</label>
              <input
                type="text"
                placeholder="e.g. Jaipur"
                value={formData.toCity}
                onChange={(e) => handleChange('toCity', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.toCity ? 'border-red-400' : ''}`}
              />
              {errors.toCity && <p className="text-red-500 text-[11px] mt-1">{errors.toCity}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500">Duration *</label>
              <input
                type="text"
                placeholder="e.g. 5h 30m"
                value={formData.duration}
                onChange={(e) => handleChange('duration', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.duration ? 'border-red-400' : ''}`}
              />
              {errors.duration && <p className="text-red-500 text-[11px] mt-1">{errors.duration}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500">Bus Type</label>
              <CustomSelect
                options={busTypeOptions}
                value={formData.busType}
                onChange={(val) => handleChange('busType', val)}
              />
            </div>
          </div>
        </div>

        {/* Operator Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Building2 size={16} className="text-blue-600 shrink-0" /> Operator Information
          </h3>
          <div>
            <label className="text-xs text-gray-500">Operator Name *</label>
            <input
              type="text"
              placeholder="e.g. RedLine Travels"
              value={formData.operator}
              onChange={(e) => handleChange('operator', e.target.value)}
              className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.operator ? 'border-red-400' : ''}`}
            />
            {errors.operator && <p className="text-red-500 text-[11px] mt-1">{errors.operator}</p>}
          </div>
        </div>

        {/* Seats & Pricing */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Sofa size={16} className="text-blue-600 shrink-0" /> Seats & Pricing
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500">Total Seats *</label>
              <input
                type="number"
                placeholder="e.g. 40"
                value={formData.totalSeats}
                onChange={(e) => handleChange('totalSeats', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.totalSeats ? 'border-red-400' : ''}`}
              />
              {errors.totalSeats && <p className="text-red-500 text-[11px] mt-1">{errors.totalSeats}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500">Fare (₹) *</label>
              <input
                type="number"
                placeholder="e.g. 850"
                value={formData.fare}
                onChange={(e) => handleChange('fare', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.fare ? 'border-red-400' : ''}`}
              />
              {errors.fare && <p className="text-red-500 text-[11px] mt-1">{errors.fare}</p>}
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Amenities</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(amenityIcons).map(([amenity, Icon]) => (
              <button
                key={amenity}
                type="button"
                onClick={() => toggleAmenity(amenity)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition ${
                  formData.amenities.includes(amenity)
                    ? 'bg-blue-600 text-white border-blue-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon size={13} /> {amenity}
              </button>
            ))}
          </div>
        </div>

        {/* Status */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Bus size={16} className="text-blue-600 shrink-0" /> Status
          </h3>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
              <input
                type="radio"
                name="status"
                checked={formData.status === 'Active'}
                onChange={() => handleChange('status', 'Active')}
                className="text-blue-600 focus:ring-blue-500"
              />
              Active
            </label>
            <label className="flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
              <input
                type="radio"
                name="status"
                checked={formData.status === 'Inactive'}
                onChange={() => handleChange('status', 'Inactive')}
                className="text-blue-600 focus:ring-blue-500"
              />
              Inactive
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 pt-3 border-t">
          <button
            type="submit"
            className="w-full sm:w-auto bg-blue-600 text-white text-xs sm:text-sm px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Add Bus Route
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto border text-gray-600 text-xs sm:text-sm px-6 py-2.5 rounded-lg hover:bg-gray-50 transition"
          >
            Reset Form
          </button>
        </div>
      </form>
    </div>
  )
}

export default AddBusRoute