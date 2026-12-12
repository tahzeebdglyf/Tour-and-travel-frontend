import { useState, useRef, useEffect } from 'react'
import { Globe, User, FileText, IndianRupee, CheckCircle2, X, Calendar, Upload, Trash2, ChevronDown } from 'lucide-react'

const countryOptions = ['USA', 'UK', 'Schengen', 'Dubai', 'Canada', 'Australia', 'Singapore', 'Thailand']
const visaTypeOptions = ['Tourist', 'Business', 'Student', 'Work']
const documentsList = ['Passport Copy', 'Photograph', 'Bank Statement', 'Employment Letter', 'Travel Itinerary', 'Hotel Booking']

const emptyForm = {
  applicantName: '',
  email: '',
  phone: '',
  passportNumber: '',
  country: 'USA',
  visaType: 'Tourist',
  travelDate: '',
  processingTime: '',
  fee: '',
  status: 'Pending',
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

function AddNewApplication() {
  const [formData, setFormData] = useState(emptyForm)
  const [uploadedDocs, setUploadedDocs] = useState([])
  const [errors, setErrors] = useState({})
  const [showSuccess, setShowSuccess] = useState(false)

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const toggleDoc = (doc) => {
    setUploadedDocs((prev) =>
      prev.includes(doc) ? prev.filter((d) => d !== doc) : [...prev, doc]
    )
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.applicantName.trim()) newErrors.applicantName = 'Applicant name is required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Enter a valid email'
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required'
    if (!formData.passportNumber.trim()) newErrors.passportNumber = 'Passport number is required'
    if (!formData.travelDate) newErrors.travelDate = 'Travel date is required'
    if (!formData.fee || Number(formData.fee) <= 0) newErrors.fee = 'Enter a valid visa fee'
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    console.log('New Visa Application Submitted:', { ...formData, documents: uploadedDocs })

    setShowSuccess(true)
    setFormData(emptyForm)
    setUploadedDocs([])
    setErrors({})

    setTimeout(() => setShowSuccess(false), 3000)
  }

  const handleReset = () => {
    setFormData(emptyForm)
    setUploadedDocs([])
    setErrors({})
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">New Visa Application</h1>
        
      </div>

      {/* Success Banner */}
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>Application submitted successfully! ✅</span>
          </div>
          <button onClick={() => setShowSuccess(false)} className="text-green-700 hover:text-green-900"><X size={16} /></button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 space-y-5 sm:space-y-6">
        {/* Applicant Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <User size={16} className="text-blue-600 shrink-0" /> Applicant Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 font-medium">Full Name *</label>
              <input
                type="text"
                placeholder="e.g. Rahul Sharma"
                value={formData.applicantName}
                onChange={(e) => handleChange('applicantName', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.applicantName ? 'border-red-400' : ''}`}
              />
              {errors.applicantName && <p className="text-red-500 text-[11px] mt-1">{errors.applicantName}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Email *</label>
              <input
                type="email"
                placeholder="e.g. rahul@email.com"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.email ? 'border-red-400' : ''}`}
              />
              {errors.email && <p className="text-red-500 text-[11px] mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Phone Number *</label>
              <input
                type="text"
                placeholder="e.g. +91 98765 43210"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.phone ? 'border-red-400' : ''}`}
              />
              {errors.phone && <p className="text-red-500 text-[11px] mt-1">{errors.phone}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 font-medium">Passport Number *</label>
              <input
                type="text"
                placeholder="e.g. M1234567"
                value={formData.passportNumber}
                onChange={(e) => handleChange('passportNumber', e.target.value.toUpperCase())}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.passportNumber ? 'border-red-400' : ''}`}
              />
              {errors.passportNumber && <p className="text-red-500 text-[11px] mt-1">{errors.passportNumber}</p>}
            </div>
          </div>
        </div>

        {/* Visa Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Globe size={16} className="text-blue-600 shrink-0" /> Visa Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <CustomSelect
                label="Destination Country"
                value={formData.country}
                onChange={(val) => handleChange('country', val)}
                options={countryOptions.map((c) => ({ value: c, label: c }))}
              />
            </div>
            <div>
              <CustomSelect
                label="Visa Type"
                value={formData.visaType}
                onChange={(val) => handleChange('visaType', val)}
                options={visaTypeOptions.map((v) => ({ value: v, label: v }))}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Intended Travel Date *</label>
              <input
                type="date"
                value={formData.travelDate}
                onChange={(e) => handleChange('travelDate', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.travelDate ? 'border-red-400' : ''}`}
              />
              {errors.travelDate && <p className="text-red-500 text-[11px] mt-1">{errors.travelDate}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Expected Processing Time</label>
              <input
                type="text"
                placeholder="e.g. 10-15 days"
                value={formData.processingTime}
                onChange={(e) => handleChange('processingTime', e.target.value)}
                className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Fee */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <IndianRupee size={16} className="text-blue-600 shrink-0" /> Visa Fee
          </h3>
          <div className="w-full sm:w-1/2">
            <label className="text-xs text-gray-500 font-medium">Fee Amount (₹) *</label>
            <input
              type="number"
              placeholder="e.g. 8500"
              value={formData.fee}
              onChange={(e) => handleChange('fee', e.target.value)}
              className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.fee ? 'border-red-400' : ''}`}
            />
            {errors.fee && <p className="text-red-500 text-[11px] mt-1">{errors.fee}</p>}
          </div>
        </div>

        {/* Documents Checklist */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <FileText size={16} className="text-blue-600 shrink-0" /> Documents Submitted
          </h3>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {documentsList.map((doc) => (
              <button
                key={doc}
                type="button"
                onClick={() => toggleDoc(doc)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition cursor-pointer ${
                  uploadedDocs.includes(doc)
                    ? 'bg-blue-600 text-white border-blue-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {uploadedDocs.includes(doc) ? <CheckCircle2 size={13} className="shrink-0" /> : <Upload size={13} className="shrink-0" />}
                {doc}
              </button>
            ))}
          </div>
          <p className="text-[10px] sm:text-[11px] text-gray-400 mt-2">
            {uploadedDocs.length} of {documentsList.length} documents marked as received
          </p>
        </div>

        {/* Status */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Initial Status</h3>
          <div className="flex flex-wrap gap-6">
            {['Pending', 'Under Review'].map((s) => (
              <label key={s} className="flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  checked={formData.status === s}
                  onChange={() => handleChange('status', s)}
                  className="text-blue-600 focus:ring-blue-500"
                />
                {s}
              </label>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 pt-3 border-t">
          <button
            type="submit"
            className="w-full sm:w-auto bg-blue-600 text-white text-xs sm:text-sm px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-medium cursor-pointer"
          >
            Submit Application
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto border text-gray-600 text-xs sm:text-sm px-6 py-2.5 rounded-lg hover:bg-gray-50 transition cursor-pointer"
          >
            Reset Form
          </button>
        </div>
      </form>
    </div>
  )
}

export default AddNewApplication