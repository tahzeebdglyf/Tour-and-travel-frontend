import { useState, useRef, useEffect } from 'react'
import { BookUser, User, FileText, IndianRupee, CheckCircle2, X, Upload, ChevronDown } from 'lucide-react'

const typeOptions = ['New Passport', 'Renewal', 'Damaged/Lost', 'Minor Passport']
const categoryOptions = ['Normal', 'Tatkal']
const documentsList = ['Aadhaar Card', 'Birth Certificate', 'Address Proof', 'Photograph', 'Old Passport (Renewal)', 'Annexure Form']

const feeMap = {
  'New Passport': { Normal: 1500, Tatkal: 3500 },
  'Renewal': { Normal: 1500, Tatkal: 3500 },
  'Damaged/Lost': { Normal: 3000, Tatkal: 4500 },
  'Minor Passport': { Normal: 1000, Tatkal: 3000 },
}

const emptyForm = {
  applicantName: '',
  dob: '',
  email: '',
  phone: '',
  aadhaarNumber: '',
  type: 'New Passport',
  category: 'Normal',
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

function PassportNewApplication() {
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
    if (!formData.dob) newErrors.dob = 'Date of birth is required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Enter a valid email'
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required'
    if (!formData.aadhaarNumber.trim()) newErrors.aadhaarNumber = 'Aadhaar number is required'
    else if (!/^\d{12}$/.test(formData.aadhaarNumber.replace(/\s/g, ''))) newErrors.aadhaarNumber = 'Aadhaar must be 12 digits'
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    const fee = feeMap[formData.type][formData.category]
    console.log('New Passport Application Submitted:', { ...formData, fee, documents: uploadedDocs })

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

  const currentFee = feeMap[formData.type]?.[formData.category] || 0

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">New Application</h1>
       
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
              <label className="text-xs text-gray-500 font-medium">Full Name (as per Aadhaar) *</label>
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
              <label className="text-xs text-gray-500 font-medium">Date of Birth *</label>
              <input
                type="date"
                value={formData.dob}
                onChange={(e) => handleChange('dob', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.dob ? 'border-red-400' : ''}`}
              />
              {errors.dob && <p className="text-red-500 text-[11px] mt-1">{errors.dob}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Aadhaar Number *</label>
              <input
                type="text"
                maxLength={12}
                placeholder="e.g. 123456789012"
                value={formData.aadhaarNumber}
                onChange={(e) => handleChange('aadhaarNumber', e.target.value.replace(/\D/g, ''))}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.aadhaarNumber ? 'border-red-400' : ''}`}
              />
              {errors.aadhaarNumber && <p className="text-red-500 text-[11px] mt-1">{errors.aadhaarNumber}</p>}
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
          </div>
        </div>

        {/* Application Type */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <BookUser size={16} className="text-blue-600 shrink-0" /> Application Type
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <CustomSelect
                label="Type"
                value={formData.type}
                onChange={(val) => handleChange('type', val)}
                options={typeOptions.map((t) => ({ value: t, label: t }))}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium block mb-1">Category</label>
              <div className="flex items-center gap-4 mt-2">
                {categoryOptions.map((c) => (
                  <label key={c} className="flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      checked={formData.category === c}
                      onChange={() => handleChange('category', c)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    {c}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Fee display */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <IndianRupee size={16} className="text-blue-600 shrink-0" /> Applicable Fee
          </h3>
          <div className="bg-blue-50 rounded-lg px-4 py-3 flex items-center justify-between w-full sm:w-1/2">
            <span className="text-xs text-gray-600 truncate mr-2">{formData.type} ({formData.category})</span>
            <span className="font-bold text-blue-600 text-base sm:text-lg shrink-0">₹{currentFee}</span>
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

export default PassportNewApplication 