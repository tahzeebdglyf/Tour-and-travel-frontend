import { useState } from 'react'
import { DollarSign, TrendingUp, CheckCircle2, X, Globe } from 'lucide-react'

const currencyFlags = {
  USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧', AED: '🇦🇪', SGD: '🇸🇬',
  AUD: '🇦🇺', CAD: '🇨🇦', JPY: '🇯🇵', THB: '🇹🇭', CHF: '🇨🇭',
  NZD: '🇳🇿', HKD: '🇭🇰', SAR: '🇸🇦', MYR: '🇲🇾',
}

const commonCurrencies = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'SGD', name: 'Singapore Dollar' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'THB', name: 'Thai Baht' },
  { code: 'CHF', name: 'Swiss Franc' },
  { code: 'NZD', name: 'New Zealand Dollar' },
  { code: 'SAR', name: 'Saudi Riyal' },
]

const emptyForm = {
  code: '',
  name: '',
  buyRate: '',
  sellRate: '',
  minOrderAmount: '',
  maxOrderAmount: '',
  status: 'Active',
}

function AddCurrency() {
  const [formData, setFormData] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [showSuccess, setShowSuccess] = useState(false)

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const handleQuickSelect = (curr) => {
    setFormData((prev) => ({ ...prev, code: curr.code, name: curr.name }))
    if (errors.code) setErrors((prev) => ({ ...prev, code: '' }))
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.code.trim()) newErrors.code = 'Currency code is required'
    else if (!/^[A-Z]{3}$/.test(formData.code.toUpperCase())) newErrors.code = 'Enter a valid 3-letter code (e.g. USD)'
    if (!formData.name.trim()) newErrors.name = 'Currency name is required'
    if (!formData.buyRate || Number(formData.buyRate) <= 0) newErrors.buyRate = 'Enter a valid buy rate'
    if (!formData.sellRate || Number(formData.sellRate) <= 0) newErrors.sellRate = 'Enter a valid sell rate'
    if (formData.buyRate && formData.sellRate && Number(formData.sellRate) < Number(formData.buyRate)) {
      newErrors.sellRate = 'Sell rate should be higher than buy rate'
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

    console.log('New Currency Added:', {
      ...formData,
      code: formData.code.toUpperCase(),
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

  const spread = formData.buyRate && formData.sellRate
    ? (Number(formData.sellRate) - Number(formData.buyRate)).toFixed(2)
    : null

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">Add Currency</h1>
       
      </div>

      {/* Success Banner */}
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>Currency added successfully! ✅</span>
          </div>
          <button onClick={() => setShowSuccess(false)} className="text-green-700 hover:text-green-900"><X size={16} /></button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 space-y-5 sm:space-y-6">
        {/* Quick Select */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Globe size={16} className="text-blue-600 shrink-0" /> Quick Select Currency
          </h3>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {commonCurrencies.map((curr) => (
              <button
                key={curr.code}
                type="button"
                onClick={() => handleQuickSelect(curr)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition cursor-pointer ${
                  formData.code === curr.code
                    ? 'bg-blue-600 text-white border-blue-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span className="shrink-0">{currencyFlags[curr.code] || '🌍'}</span> {curr.code}
              </button>
            ))}
          </div>
        </div>

        {/* Currency Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <DollarSign size={16} className="text-blue-600 shrink-0" /> Currency Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Currency Code * (3 letters)</label>
              <input
                type="text"
                maxLength={3}
                placeholder="e.g. USD"
                value={formData.code}
                onChange={(e) => handleChange('code', e.target.value.toUpperCase())}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm uppercase outline-none focus:border-blue-500 bg-white ${errors.code ? 'border-red-400' : ''}`}
              />
              {errors.code && <p className="text-red-500 text-[11px] mt-1">{errors.code}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Currency Name *</label>
              <input
                type="text"
                placeholder="e.g. US Dollar"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.name ? 'border-red-400' : ''}`}
              />
              {errors.name && <p className="text-red-500 text-[11px] mt-1">{errors.name}</p>}
            </div>
          </div>
        </div>

        {/* Rates */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <TrendingUp size={16} className="text-blue-600 shrink-0" /> Exchange Rates (per unit, in ₹)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">We Buy At (₹) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g. 83.45"
                value={formData.buyRate}
                onChange={(e) => handleChange('buyRate', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.buyRate ? 'border-red-400' : ''}`}
              />
              {errors.buyRate && <p className="text-red-500 text-[11px] mt-1">{errors.buyRate}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">We Sell At (₹) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g. 84.85"
                value={formData.sellRate}
                onChange={(e) => handleChange('sellRate', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.sellRate ? 'border-red-400' : ''}`}
              />
              {errors.sellRate && <p className="text-red-500 text-[11px] mt-1">{errors.sellRate}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Spread</label>
              <div className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm bg-gray-50 text-gray-600 font-semibold">
                {spread !== null ? `₹${spread}` : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Order Limits */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Order Limits (optional)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Minimum Order Amount</label>
              <input
                type="number"
                placeholder="e.g. 100"
                value={formData.minOrderAmount}
                onChange={(e) => handleChange('minOrderAmount', e.target.value)}
                className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Maximum Order Amount</label>
              <input
                type="number"
                placeholder="e.g. 25000"
                value={formData.maxOrderAmount}
                onChange={(e) => handleChange('maxOrderAmount', e.target.value)}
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
            Add Currency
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

export default AddCurrency