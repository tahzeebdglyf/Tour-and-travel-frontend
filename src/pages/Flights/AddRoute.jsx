import { useState, useRef, useEffect } from 'react'
import { Plane, MapPin, Building2, Clock, IndianRupee, CheckCircle2, X, ChevronDown } from 'lucide-react'

const emptyForm = {
  fromCity: '',
  toCity: '',
  airline: '',
  code: '',
  tripType: 'One Way',
  routeType: 'Domestic',
  duration: '',
  frequency: 'Daily',
  basePrice: '',
  tax: '',
  status: 'Active',
}

// Custom Select Component (Prevents Native Pop-out Overflow)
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
        <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-100 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto py-1 text-xs sm:text-sm">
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

function AddRoute() {
  const [formData, setFormData] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [showSuccess, setShowSuccess] = useState(false)

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.fromCity.trim()) newErrors.fromCity = 'From city zaroori hai'
    if (!formData.toCity.trim()) newErrors.toCity = 'To city zaroori hai'
    if (!formData.airline.trim()) newErrors.airline = 'Airline naam zaroori hai'
    if (!formData.code.trim()) newErrors.code = 'Airline code zaroori hai'
    if (!formData.duration.trim()) newErrors.duration = 'Duration zaroori hai'
    if (!formData.basePrice || Number(formData.basePrice) <= 0) newErrors.basePrice = 'Sahi base price daalo'
    if (!formData.tax || Number(formData.tax) < 0) newErrors.tax = 'Sahi tax amount daalo'
    if (formData.fromCity.trim().toLowerCase() === formData.toCity.trim().toLowerCase() && formData.fromCity.trim()) {
      newErrors.toCity = 'From aur To city same nahi ho sakti'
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

    console.log('New Route Submitted:', {
      ...formData,
      totalPrice: Number(formData.basePrice) + Number(formData.tax),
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

  const totalPrice =
    (Number(formData.basePrice) || 0) + (Number(formData.tax) || 0)

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Add New Flight Route</h1>
        </div>
      </div>

      {/* Success Banner */}
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>Route Added successfully ✅</span>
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
                placeholder="e.g. Mumbai"
                value={formData.toCity}
                onChange={(e) => handleChange('toCity', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.toCity ? 'border-red-400' : ''}`}
              />
              {errors.toCity && <p className="text-red-500 text-[11px] mt-1">{errors.toCity}</p>}
            </div>

            <div>
              <label className="text-xs text-gray-500">Trip Type</label>
              <CustomSelect
                options={['One Way', 'Round Trip']}
                value={formData.tripType}
                onChange={(val) => handleChange('tripType', val)}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Route Type</label>
              <CustomSelect
                options={['Domestic', 'International']}
                value={formData.routeType}
                onChange={(val) => handleChange('routeType', val)}
              />
            </div>
          </div>
        </div>

        {/* Airline Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Building2 size={16} className="text-blue-600 shrink-0" /> Airline Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500">Airline Name *</label>
              <input
                type="text"
                placeholder="e.g. IndiGo"
                value={formData.airline}
                onChange={(e) => handleChange('airline', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.airline ? 'border-red-400' : ''}`}
              />
              {errors.airline && <p className="text-red-500 text-[11px] mt-1">{errors.airline}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500">Airline Code *</label>
              <input
                type="text"
                placeholder="e.g. 6E"
                value={formData.code}
                onChange={(e) => handleChange('code', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.code ? 'border-red-400' : ''}`}
              />
              {errors.code && <p className="text-red-500 text-[11px] mt-1">{errors.code}</p>}
            </div>
          </div>
        </div>

        {/* Schedule Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Clock size={16} className="text-blue-600 shrink-0" /> Schedule Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500">Duration *</label>
              <input
                type="text"
                placeholder="e.g. 02h 15m"
                value={formData.duration}
                onChange={(e) => handleChange('duration', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.duration ? 'border-red-400' : ''}`}
              />
              {errors.duration && <p className="text-red-500 text-[11px] mt-1">{errors.duration}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500">Frequency</label>
              <CustomSelect
                options={['Daily', 'Weekdays Only', 'Weekends Only', 'Alternate Days']}
                value={formData.frequency}
                onChange={(val) => handleChange('frequency', val)}
              />
            </div>
          </div>
        </div>

        {/* Pricing Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <IndianRupee size={16} className="text-blue-600 shrink-0" /> Pricing Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500">Base Price (₹) *</label>
              <input
                type="number"
                placeholder="e.g. 5250"
                value={formData.basePrice}
                onChange={(e) => handleChange('basePrice', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.basePrice ? 'border-red-400' : ''}`}
              />
              {errors.basePrice && <p className="text-red-500 text-[11px] mt-1">{errors.basePrice}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500">Tax (₹) *</label>
              <input
                type="number"
                placeholder="e.g. 1050"
                value={formData.tax}
                onChange={(e) => handleChange('tax', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.tax ? 'border-red-400' : ''}`}
              />
              {errors.tax && <p className="text-red-500 text-[11px] mt-1">{errors.tax}</p>}
            </div>
            <div className="sm:col-span-2 md:col-span-1">
              <label className="text-xs text-gray-500">Total Price (₹)</label>
              <div className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm bg-gray-50 text-gray-600 font-semibold">
                ₹ {totalPrice.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Status */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Plane size={16} className="text-blue-600 shrink-0" /> Status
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
            Add Flight Route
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

export default AddRoute