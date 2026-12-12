import { useState, useRef, useEffect } from 'react'
import { ShieldCheck, IndianRupee, CheckCircle2, X, Globe, Heart, ChevronDown } from 'lucide-react'

const planTypeOptions = ['Single Trip', 'Multi Trip (Annual)', 'Student Travel', 'Senior Citizen', 'Family Floater']
const coverageOptions = ['Domestic', 'International (Excl. USA/Canada)', 'International (Incl. USA/Canada)', 'Worldwide']

const coverageFeaturesList = [
  'Medical Emergency', 'Trip Cancellation', 'Trip Delay', 'Baggage Loss',
  'Passport Loss', 'Personal Accident', 'Emergency Evacuation', 'COVID-19 Cover',
  'Adventure Sports', 'Pre-existing Disease Cover',
]

const emptyForm = {
  planName: '',
  provider: '',
  planType: 'Single Trip',
  coverageArea: 'Worldwide',
  sumInsured: '',
  premium: '',
  minAge: '',
  maxAge: '',
  maxTripDuration: '',
  features: [],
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

function AddNewPlan() {
  const [formData, setFormData] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [showSuccess, setShowSuccess] = useState(false)

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const toggleFeature = (feature) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter((f) => f !== feature)
        : [...prev.features, feature]
    }))
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.planName.trim()) newErrors.planName = 'Plan name is required'
    if (!formData.provider.trim()) newErrors.provider = 'Insurance provider is required'
    if (!formData.sumInsured || Number(formData.sumInsured) <= 0) newErrors.sumInsured = 'Enter a valid sum insured amount'
    if (!formData.premium || Number(formData.premium) <= 0) newErrors.premium = 'Enter a valid premium amount'
    if (formData.minAge && formData.maxAge && Number(formData.minAge) >= Number(formData.maxAge)) {
      newErrors.maxAge = 'Max age should be greater than min age'
    }
    if (formData.features.length === 0) newErrors.features = 'Select at least one coverage feature'
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    console.log('New Insurance Plan Submitted:', formData)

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
      <div>
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">Add New Plan</h1>
       
      </div>

      {/* Success Banner */}
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>Insurance plan added successfully! ✅</span>
          </div>
          <button onClick={() => setShowSuccess(false)} className="text-green-700 hover:text-green-900"><X size={16} /></button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 space-y-5 sm:space-y-6">
        {/* Plan Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <ShieldCheck size={16} className="text-blue-600 shrink-0" /> Plan Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Plan Name *</label>
              <input
                type="text"
                placeholder="e.g. Global Travel Shield"
                value={formData.planName}
                onChange={(e) => handleChange('planName', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.planName ? 'border-red-400' : ''}`}
              />
              {errors.planName && <p className="text-red-500 text-[11px] mt-1">{errors.planName}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Insurance Provider *</label>
              <input
                type="text"
                placeholder="e.g. HDFC Ergo, Tata AIG"
                value={formData.provider}
                onChange={(e) => handleChange('provider', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.provider ? 'border-red-400' : ''}`}
              />
              {errors.provider && <p className="text-red-500 text-[11px] mt-1">{errors.provider}</p>}
            </div>
            <div>
              <CustomSelect
                label="Plan Type"
                value={formData.planType}
                onChange={(val) => handleChange('planType', val)}
                options={planTypeOptions.map((t) => ({ value: t, label: t }))}
              />
            </div>
            <div>
              <CustomSelect
                label="Coverage Area"
                value={formData.coverageArea}
                onChange={(val) => handleChange('coverageArea', val)}
                options={coverageOptions.map((c) => ({ value: c, label: c }))}
              />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <IndianRupee size={16} className="text-blue-600 shrink-0" /> Pricing
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Sum Insured (₹) *</label>
              <input
                type="number"
                placeholder="e.g. 5000000"
                value={formData.sumInsured}
                onChange={(e) => handleChange('sumInsured', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.sumInsured ? 'border-red-400' : ''}`}
              />
              {errors.sumInsured && <p className="text-red-500 text-[11px] mt-1">{errors.sumInsured}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Premium (₹, per trip) *</label>
              <input
                type="number"
                placeholder="e.g. 850"
                value={formData.premium}
                onChange={(e) => handleChange('premium', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.premium ? 'border-red-400' : ''}`}
              />
              {errors.premium && <p className="text-red-500 text-[11px] mt-1">{errors.premium}</p>}
            </div>
          </div>
        </div>

        {/* Eligibility */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Heart size={16} className="text-blue-600 shrink-0" /> Eligibility & Duration
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Minimum Age</label>
              <input
                type="number"
                placeholder="e.g. 0"
                value={formData.minAge}
                onChange={(e) => handleChange('minAge', e.target.value)}
                className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Maximum Age</label>
              <input
                type="number"
                placeholder="e.g. 70"
                value={formData.maxAge}
                onChange={(e) => handleChange('maxAge', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.maxAge ? 'border-red-400' : ''}`}
              />
              {errors.maxAge && <p className="text-red-500 text-[11px] mt-1">{errors.maxAge}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Max Trip Duration (days)</label>
              <input
                type="number"
                placeholder="e.g. 90"
                value={formData.maxTripDuration}
                onChange={(e) => handleChange('maxTripDuration', e.target.value)}
                className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Coverage Features */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Coverage Features *</h3>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {coverageFeaturesList.map((feature) => (
              <button
                key={feature}
                type="button"
                onClick={() => toggleFeature(feature)}
                className={`px-3 py-1.5 rounded-lg text-xs border transition cursor-pointer ${
                  formData.features.includes(feature)
                    ? 'bg-blue-600 text-white border-blue-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {formData.features.includes(feature) && '✓ '}{feature}
              </button>
            ))}
          </div>
          {errors.features && <p className="text-red-500 text-[11px] mt-1">{errors.features}</p>}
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
            className="w-full sm:w-auto bg-blue-600 text-white text-xs sm:text-sm px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-medium cursor-pointer"
          >
            Add Plan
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

export default AddNewPlan