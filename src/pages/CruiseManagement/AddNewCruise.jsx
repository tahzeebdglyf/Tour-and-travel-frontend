import { useState, useRef, useEffect } from 'react'
import { Ship, MapPin, IndianRupee, CheckCircle2, X, ImagePlus, Trash2 } from 'lucide-react'

const emptyForm = {
  name: '', operator: '', from: '', to: '', departure: '',
  nights: '', price: '', description: '', status: 'Active',
}

const sections = [
  {
    title: 'Cruise Information',
    icon: Ship,
    fields: [
      { key: 'name', label: 'Cruise Name *', placeholder: 'e.g. Cordelia Empress' },
      { key: 'operator', label: 'Operator *', placeholder: 'e.g. Cordelia Cruises' },
    ],
  },
  {
    title: 'Route & Schedule',
    icon: MapPin,
    fields: [
      { key: 'from', label: 'Departure Port *', placeholder: 'e.g. Mumbai' },
      { key: 'to', label: 'Destination *', placeholder: 'e.g. Goa' },
      { key: 'departure', label: 'Departure Date *', type: 'date' },
      { key: 'nights', label: 'Nights *', type: 'number', placeholder: 'e.g. 3' },
    ],
  },
  {
    title: 'Pricing',
    icon: IndianRupee,
    fields: [
      { key: 'price', label: 'Starting Price (₹) *', type: 'number', placeholder: 'e.g. 25000' },
    ],
  },
]

function AddNewCruise() {
  const [formData, setFormData] = useState(emptyForm)
  const [image, setImage] = useState(null)
  const [errors, setErrors] = useState({})
  const [showSuccess, setShowSuccess] = useState(false)
  const fileInputRef = useRef(null)

  // Preview URL aur success timer ko cleanup karta hai
  useEffect(() => () => { if (image) URL.revokeObjectURL(image) }, [image])

  useEffect(() => {
    if (!showSuccess) return
    const timer = setTimeout(() => setShowSuccess(false), 3000)
    return () => clearTimeout(timer)
  }, [showSuccess])

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const handleImageSelect = (e) => {
    const file = e.target.files[0]
    if (file) setImage(URL.createObjectURL(file))
  }

  const handleReset = () => {
    setFormData(emptyForm)
    setImage(null)
    setErrors({})
  }

  const validate = () => {
    const newErrors = {}
    sections.flatMap((s) => s.fields).forEach(({ key, label, type }) => {
      const value = formData[key].trim()
      const name = label.replace(' *', '')
      if (!value) newErrors[key] = `${name} is required`
      else if (type === 'number' && Number(value) <= 0) newErrors[key] = `${name} must be greater than 0`
    })
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) return setErrors(validationErrors)

    console.log('New Cruise Submitted:', { ...formData, image })
    handleReset()
    setShowSuccess(true)
  }

  const inputClass = 'w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white'
  const headingClass = 'font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2'

  return (
    <div className="space-y-4 sm:space-y-5">
      <h1 className="text-lg sm:text-xl font-bold text-gray-800">Add New Cruise</h1>

      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm px-4 py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>Cruise added successfully!</span>
          </div>
          <button type="button" onClick={() => setShowSuccess(false)}><X size={16} /></button>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 space-y-5 sm:space-y-6">
        <div>
          <h3 className={headingClass}><ImagePlus size={16} className="text-blue-600" /> Cruise Photo</h3>
          {!image ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition"
            >
              <ImagePlus size={24} className="mx-auto text-gray-400 mb-2" />
              <p className="text-xs sm:text-sm text-gray-600 font-medium">Click to upload cruise photo</p>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
            </div>
          ) : (
            <div className="relative w-32 h-32">
              <img src={image} alt="cruise" className="w-full h-full object-cover rounded-lg border" />
              <button type="button" onClick={() => setImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow cursor-pointer">
                <Trash2 size={12} />
              </button>
            </div>
          )}
        </div>

        {sections.map(({ title, icon: Icon, fields }) => (
          <div key={title}>
            <h3 className={headingClass}><Icon size={16} className="text-blue-600" /> {title}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              {fields.map(({ key, label, type = 'text', placeholder }) => (
                <div key={key}>
                  <label className="text-xs text-gray-500 font-medium">{label}</label>
                  <input
                    type={type}
                    placeholder={placeholder}
                    value={formData[key]}
                    onChange={(e) => handleChange(key, e.target.value)}
                    className={`${inputClass} ${errors[key] ? 'border-red-400' : ''}`}
                  />
                  {errors[key] && <p className="text-red-500 text-[11px] mt-1">{errors[key]}</p>}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div>
          <label className="text-xs text-gray-500 font-medium">Description</label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Status</h3>
          <div className="flex items-center gap-6">
            {['Active', 'Sold Out', 'Cancelled'].map((s) => (
              <label key={s} className="flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
                <input type="radio" name="status" checked={formData.status === s} onChange={() => handleChange('status', s)} />
                {s}
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 pt-3 border-t">
          <button type="submit" className="w-full sm:w-auto bg-blue-600 text-white text-xs sm:text-sm px-6 py-2.5 rounded-lg hover:bg-blue-700 font-medium cursor-pointer">
            Add Cruise
          </button>
          <button type="button" onClick={handleReset} className="w-full sm:w-auto border text-gray-600 text-xs sm:text-sm px-6 py-2.5 rounded-lg hover:bg-gray-50 cursor-pointer">
            Reset Form
          </button>
        </div>
      </form>
    </div>
  )
}

export default AddNewCruise