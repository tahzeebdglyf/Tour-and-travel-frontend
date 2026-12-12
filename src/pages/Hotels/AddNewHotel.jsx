import { useState, useRef, useEffect } from 'react'
import { Building2, MapPin, BedDouble, CheckCircle2, X, ChevronDown } from 'lucide-react'

const emptyForm = {
  name: '',
  code: '',
  city: '',
  country: '',
  address: '',
  rating: '',
  type: 'Business',
  contractStatus: 'Non-Contracted',
  rooms: '',
  rate: '',
  amenities: [],
  status: 'Active',
}

const amenitiesList = ['Free WiFi', 'Swimming Pool', 'Gym', 'Spa', 'Restaurant', 'Airport Shuttle', 'Parking', 'Room Service']

// 🟢 Reusable Safe Dropdown (Screen Bounds ke Andar Rehta Hai)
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

function AddNewHotel() {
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
    if (!formData.name.trim()) newErrors.name = 'Hotel name is required'
    if (!formData.city.trim()) newErrors.city = 'City is required'
    if (!formData.country.trim()) newErrors.country = 'Country is required'
    if (!formData.rating || Number(formData.rating) <= 0 || Number(formData.rating) > 5) {
      newErrors.rating = 'Rating must be between 1 and 5'
    }
    if (!formData.rooms || Number(formData.rooms) <= 0) newErrors.rooms = 'Enter a valid number of rooms'
    if (!formData.rate || Number(formData.rate) <= 0) newErrors.rate = 'Enter a valid room rate'
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    console.log('New Hotel Submitted:', formData)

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
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Add New Hotel</h1>
        </div>
      </div>

      {/* Success Banner */}
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>Hotel added successfully! ✅</span>
          </div>
          <button onClick={() => setShowSuccess(false)} className="text-green-700 hover:text-green-900">
            <X size={16} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 space-y-5 sm:space-y-6">
        {/* Basic Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Building2 size={16} className="text-blue-600 shrink-0" /> Basic Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500">Hotel Name *</label>
              <input
                type="text"
                placeholder="e.g. The Leela Palace"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.name ? 'border-red-400' : ''}`}
              />
              {errors.name && <p className="text-red-500 text-[11px] mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500">Hotel Code</label>
              <input
                type="text"
                placeholder="e.g. HTL10011 (optional)"
                value={formData.code}
                onChange={(e) => handleChange('code', e.target.value)}
                className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Star Rating (1-5) *</label>
              <input
                type="number"
                min="1"
                max="5"
                step="0.5"
                placeholder="e.g. 4.5"
                value={formData.rating}
                onChange={(e) => handleChange('rating', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.rating ? 'border-red-400' : ''}`}
              />
              {errors.rating && <p className="text-red-500 text-[11px] mt-1">{errors.rating}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500">Hotel Type</label>
              <CustomSelect
                options={['Luxury', 'Business', 'Resort', 'Budget']}
                value={formData.type}
                onChange={(val) => handleChange('type', val)}
              />
            </div>
          </div>
        </div>

        {/* Location Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <MapPin size={16} className="text-blue-600 shrink-0" /> Location Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500">City *</label>
              <input
                type="text"
                placeholder="e.g. New Delhi"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.city ? 'border-red-400' : ''}`}
              />
              {errors.city && <p className="text-red-500 text-[11px] mt-1">{errors.city}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500">Country *</label>
              <input
                type="text"
                placeholder="e.g. India"
                value={formData.country}
                onChange={(e) => handleChange('country', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.country ? 'border-red-400' : ''}`}
              />
              {errors.country && <p className="text-red-500 text-[11px] mt-1">{errors.country}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500">Full Address</label>
              <input
                type="text"
                placeholder="Street, Area, Landmark"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Room & Rate Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <BedDouble size={16} className="text-blue-600 shrink-0" /> Rooms & Pricing
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500">Total Rooms *</label>
              <input
                type="number"
                placeholder="e.g. 250"
                value={formData.rooms}
                onChange={(e) => handleChange('rooms', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.rooms ? 'border-red-400' : ''}`}
              />
              {errors.rooms && <p className="text-red-500 text-[11px] mt-1">{errors.rooms}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500">Avg Room Rate (₹) *</label>
              <input
                type="number"
                placeholder="e.g. 7500"
                value={formData.rate}
                onChange={(e) => handleChange('rate', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${errors.rate ? 'border-red-400' : ''}`}
              />
              {errors.rate && <p className="text-red-500 text-[11px] mt-1">{errors.rate}</p>}
            </div>
            <div className="sm:col-span-2 md:col-span-1">
              <label className="text-xs text-gray-500">Contract Status</label>
              <CustomSelect
                options={['Contracted', 'Non-Contracted']}
                value={formData.contractStatus}
                onChange={(val) => handleChange('contractStatus', val)}
              />
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Amenities</h3>
          <div className="flex flex-wrap gap-2">
            {amenitiesList.map((amenity) => (
              <button
                key={amenity}
                type="button"
                onClick={() => toggleAmenity(amenity)}
                className={`px-3 py-1.5 rounded-lg text-xs border transition ${
                  formData.amenities.includes(amenity)
                    ? 'bg-blue-600 text-white border-blue-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {amenity}
              </button>
            ))}
          </div>
        </div>

        {/* Status */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Status</h3>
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
            Add Hotel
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

export default AddNewHotel