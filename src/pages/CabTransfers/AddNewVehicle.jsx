import { useState, useRef, useEffect } from 'react'
import { Car, User, IndianRupee, CheckCircle2, X, ImagePlus, Trash2, ChevronDown } from 'lucide-react'

const vehicleTypeOptions = ['Hatchback', 'Sedan', 'SUV', 'Luxury', 'Tempo Traveller', 'Mini Bus']
const fuelTypeOptions = ['Petrol', 'Diesel', 'CNG', 'Electric']

const emptyForm = {
  vehicleName: '',
  vehicleType: 'Sedan',
  registrationNo: '',
  fuelType: 'Petrol',
  seatingCapacity: '',
  baseFare: '',
  perKmRate: '',
  driverName: '',
  driverPhone: '',
  driverLicense: '',
  status: 'Active',
}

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

function AddNewVehicle() {
  const [formData, setFormData] = useState(emptyForm)
  const [vehicleImage, setVehicleImage] = useState(null)
  const [errors, setErrors] = useState({})
  const [showSuccess, setShowSuccess] = useState(false)
  const fileInputRef = useRef(null)

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const handleImageSelect = (e) => {
    const file = e.target.files[0]
    if (file) setVehicleImage({ url: URL.createObjectURL(file), name: file.name })
  }

  const removeImage = () => setVehicleImage(null)

  const validate = () => {
    const newErrors = {}
    if (!formData.vehicleName.trim()) newErrors.vehicleName = 'Vehicle name is required'
    if (!formData.registrationNo.trim()) newErrors.registrationNo = 'Registration number is required'
    if (!formData.seatingCapacity || Number(formData.seatingCapacity) <= 0) newErrors.seatingCapacity = 'Enter a valid seating capacity'
    if (!formData.baseFare || Number(formData.baseFare) <= 0) newErrors.baseFare = 'Enter a valid base fare'
    if (!formData.perKmRate || Number(formData.perKmRate) <= 0) newErrors.perKmRate = 'Enter a valid per km rate'
    if (!formData.driverName.trim()) newErrors.driverName = 'Driver name is required'
    if (!formData.driverPhone.trim()) newErrors.driverPhone = 'Driver phone number is required'
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    console.log('New Vehicle Submitted:', { ...formData, image: vehicleImage?.url })

    setShowSuccess(true)
    setFormData(emptyForm)
    setVehicleImage(null)
    setErrors({})

    setTimeout(() => setShowSuccess(false), 3000)
  }

  const handleReset = () => {
    setFormData(emptyForm)
    setVehicleImage(null)
    setErrors({})
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">Add New Vehicle</h1>
      
      </div>

      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>Vehicle added successfully! ✅</span>
          </div>
          <button onClick={() => setShowSuccess(false)} className="text-green-700 hover:text-green-900"><X size={16} /></button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 space-y-5 sm:space-y-6">
        {/* Vehicle Image */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <ImagePlus size={16} className="text-blue-600 shrink-0" /> Vehicle Photo
          </h3>
          {!vehicleImage ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-200 rounded-lg p-5 sm:p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition"
            >
              <ImagePlus size={24} className="mx-auto text-gray-400 mb-2" />
              <p className="text-xs sm:text-sm text-gray-600 font-medium">Click to upload vehicle photo</p>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
            </div>
          ) : (
            <div className="relative w-28 h-28 sm:w-32 sm:h-32">
              <img src={vehicleImage.url} alt="vehicle" className="w-full h-full object-cover rounded-lg border" />
              <button type="button" onClick={removeImage} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 cursor-pointer shadow">
                <Trash2 size={12} />
              </button>
            </div>
          )}
        </div>

        {/* Vehicle Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Car size={16} className="text-blue-600 shrink-0" /> Vehicle Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Vehicle Name/Model *</label>
              <input
                type="text"
                placeholder="e.g. Toyota Innova Crysta"
                value={formData.vehicleName}
                onChange={(e) => handleChange('vehicleName', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.vehicleName ? 'border-red-400' : ''}`}
              />
              {errors.vehicleName && <p className="text-red-500 text-[11px] mt-1">{errors.vehicleName}</p>}
            </div>
            <div>
              <CustomSelect
                label="Vehicle Type"
                value={formData.vehicleType}
                onChange={(val) => handleChange('vehicleType', val)}
                options={vehicleTypeOptions.map((t) => ({ value: t, label: t }))}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Registration Number *</label>
              <input
                type="text"
                placeholder="e.g. DL 01 AB 1234"
                value={formData.registrationNo}
                onChange={(e) => handleChange('registrationNo', e.target.value.toUpperCase())}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm uppercase outline-none focus:border-blue-500 bg-white ${errors.registrationNo ? 'border-red-400' : ''}`}
              />
              {errors.registrationNo && <p className="text-red-500 text-[11px] mt-1">{errors.registrationNo}</p>}
            </div>
            <div>
              <CustomSelect
                label="Fuel Type"
                value={formData.fuelType}
                onChange={(val) => handleChange('fuelType', val)}
                options={fuelTypeOptions.map((f) => ({ value: f, label: f }))}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Seating Capacity *</label>
              <input
                type="number"
                placeholder="e.g. 6"
                value={formData.seatingCapacity}
                onChange={(e) => handleChange('seatingCapacity', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.seatingCapacity ? 'border-red-400' : ''}`}
              />
              {errors.seatingCapacity && <p className="text-red-500 text-[11px] mt-1">{errors.seatingCapacity}</p>}
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <IndianRupee size={16} className="text-blue-600 shrink-0" /> Fare Settings
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Base Fare (₹) *</label>
              <input
                type="number"
                placeholder="e.g. 500"
                value={formData.baseFare}
                onChange={(e) => handleChange('baseFare', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.baseFare ? 'border-red-400' : ''}`}
              />
              {errors.baseFare && <p className="text-red-500 text-[11px] mt-1">{errors.baseFare}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Per KM Rate (₹) *</label>
              <input
                type="number"
                placeholder="e.g. 14"
                value={formData.perKmRate}
                onChange={(e) => handleChange('perKmRate', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.perKmRate ? 'border-red-400' : ''}`}
              />
              {errors.perKmRate && <p className="text-red-500 text-[11px] mt-1">{errors.perKmRate}</p>}
            </div>
          </div>
        </div>

        {/* Driver Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <User size={16} className="text-blue-600 shrink-0" /> Assigned Driver
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Driver Name *</label>
              <input
                type="text"
                placeholder="e.g. Manoj Kumar"
                value={formData.driverName}
                onChange={(e) => handleChange('driverName', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.driverName ? 'border-red-400' : ''}`}
              />
              {errors.driverName && <p className="text-red-500 text-[11px] mt-1">{errors.driverName}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Driver Phone *</label>
              <input
                type="text"
                placeholder="e.g. +91 98765 43210"
                value={formData.driverPhone}
                onChange={(e) => handleChange('driverPhone', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.driverPhone ? 'border-red-400' : ''}`}
              />
              {errors.driverPhone && <p className="text-red-500 text-[11px] mt-1">{errors.driverPhone}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 font-medium">Driver License Number</label>
              <input
                type="text"
                placeholder="e.g. DL-1420110012345"
                value={formData.driverLicense}
                onChange={(e) => handleChange('driverLicense', e.target.value)}
                className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Status */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Status</h3>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
              <input type="radio" name="status" checked={formData.status === 'Active'} onChange={() => handleChange('status', 'Active')} className="text-blue-600 focus:ring-blue-500" />
              Active
            </label>
            <label className="flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
              <input type="radio" name="status" checked={formData.status === 'Inactive'} onChange={() => handleChange('status', 'Inactive')} className="text-blue-600 focus:ring-blue-500" />
              Inactive
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 pt-3 border-t">
          <button type="submit" className="w-full sm:w-auto bg-blue-600 text-white text-xs sm:text-sm px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-medium cursor-pointer">
            Add Vehicle
          </button>
          <button type="button" onClick={handleReset} className="w-full sm:w-auto border text-gray-600 text-xs sm:text-sm px-6 py-2.5 rounded-lg hover:bg-gray-50 transition cursor-pointer">
            Reset Form
          </button>
        </div>
      </form>
    </div>
  )
}

export default AddNewVehicle