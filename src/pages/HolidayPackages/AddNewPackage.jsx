import { useState, useRef, useEffect } from 'react'
import {
  MapPin, Clock, IndianRupee, CheckCircle2, X, ImagePlus, Star, Trash2, Tag, ChevronDown
} from 'lucide-react'

const categoryOptions = ['Beach', 'Heritage', 'Hills', 'Backwaters', 'Wildlife', 'Pilgrimage']
const badgeOptions = ['None', 'Best Seller', 'Trending', 'Premium']
const inclusionsList = ['Hotel', 'Flight', 'All Meals', 'Breakfast', 'Cab', 'Guide', 'Sightseeing', 'Water Sports']

const emptyForm = {
  title: '',
  destination: '',
  duration: '',
  category: 'Beach',
  price: '',
  originalPrice: '',
  badge: 'None',
  inclusions: [],
  description: '',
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

function AddNewPackage() {
  const [formData, setFormData] = useState(emptyForm)
  const [galleryImages, setGalleryImages] = useState([])
  const [coverIndex, setCoverIndex] = useState(0)
  const [errors, setErrors] = useState({})
  const [showSuccess, setShowSuccess] = useState(false)
  const fileInputRef = useRef(null)

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const toggleInclusion = (item) => {
    setFormData((prev) => ({
      ...prev,
      inclusions: prev.inclusions.includes(item)
        ? prev.inclusions.filter((i) => i !== item)
        : [...prev.inclusions, item]
    }))
  }

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    const newImages = files.map((file) => ({
      id: `${Date.now()}-${Math.random()}`,
      url: URL.createObjectURL(file),
    }))
    setGalleryImages((prev) => [...prev, ...newImages])
    e.target.value = ''
    if (errors.images) setErrors((prev) => ({ ...prev, images: '' }))
  }

  const removeImage = (id) => {
    setGalleryImages((prev) => {
      const idx = prev.findIndex((img) => img.id === id)
      const updated = prev.filter((img) => img.id !== id)
      if (idx === coverIndex) setCoverIndex(0)
      else if (idx < coverIndex) setCoverIndex((c) => Math.max(0, c - 1))
      return updated
    })
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.title.trim()) newErrors.title = 'Package title is required'
    if (!formData.destination.trim()) newErrors.destination = 'Destination is required'
    if (!formData.duration.trim()) newErrors.duration = 'Duration is required'
    if (!formData.price || Number(formData.price) <= 0) newErrors.price = 'Enter a valid price'
    if (
      formData.originalPrice &&
      Number(formData.originalPrice) < Number(formData.price)
    ) {
      newErrors.originalPrice = 'Original price should be higher than the offer price'
    }
    if (galleryImages.length === 0) newErrors.images = 'Upload at least one package image'
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    console.log('New Package Submitted:', {
      ...formData,
      coverImage: galleryImages[coverIndex]?.url,
      gallery: galleryImages.map((g) => g.url),
    })

    setShowSuccess(true)
    setFormData(emptyForm)
    setGalleryImages([])
    setCoverIndex(0)
    setErrors({})

    setTimeout(() => setShowSuccess(false), 3000)
  }

  const handleReset = () => {
    setFormData(emptyForm)
    setGalleryImages([])
    setCoverIndex(0)
    setErrors({})
  }

  const discountPercent = () => {
    const p = Number(formData.price)
    const o = Number(formData.originalPrice)
    if (!p || !o || o <= p) return null
    return Math.round(((o - p) / o) * 100)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">Add New Package</h1>
        
      </div>

      {/* Success Banner */}
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>Package added successfully! ✅</span>
          </div>
          <button onClick={() => setShowSuccess(false)} className="text-green-700 hover:text-green-900"><X size={16} /></button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 space-y-5 sm:space-y-6">
        {/* Image Upload */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <ImagePlus size={16} className="text-blue-600 shrink-0" /> Package Images
          </h3>

          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-5 sm:p-8 text-center cursor-pointer transition ${
              errors.images ? 'border-red-300 bg-red-50/30' : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50/30'
            }`}
          >
            <ImagePlus size={26} className="mx-auto text-gray-400 mb-2" />
            <p className="text-xs sm:text-sm text-gray-600 font-medium">Click to upload package photos</p>
            <p className="text-[10px] sm:text-[11px] text-gray-400 mt-1">Select multiple images (JPG, PNG, up to 5MB each)</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
          {errors.images && <p className="text-red-500 text-[11px] mt-1">{errors.images}</p>}

          {galleryImages.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {galleryImages.map((img, idx) => (
                <div key={img.id} className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border group">
                  <img src={img.url} alt={`upload-${idx}`} className="w-full h-full object-cover" />
                  {coverIndex === idx && (
                    <span className="absolute top-1 left-1 bg-blue-600 text-white text-[8px] px-1.5 py-0.5 rounded-full">
                      Cover
                    </span>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100">
                    {coverIndex !== idx && (
                      <button
                        type="button"
                        onClick={() => setCoverIndex(idx)}
                        className="bg-white/90 text-gray-700 p-1 rounded hover:bg-white"
                        title="Set as cover"
                      >
                        <Star size={11} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      className="bg-white/90 text-red-600 p-1 rounded hover:bg-white"
                      title="Remove"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Basic Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <MapPin size={16} className="text-blue-600 shrink-0" /> Package Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 font-medium">Package Title *</label>
              <input
                type="text"
                placeholder="e.g. Magical Goa Beach Escape"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.title ? 'border-red-400' : ''}`}
              />
              {errors.title && <p className="text-red-500 text-[11px] mt-1">{errors.title}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 font-medium">Destination *</label>
              <input
                type="text"
                placeholder="e.g. Goa, India"
                value={formData.destination}
                onChange={(e) => handleChange('destination', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.destination ? 'border-red-400' : ''}`}
              />
              {errors.destination && <p className="text-red-500 text-[11px] mt-1">{errors.destination}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Duration *</label>
              <input
                type="text"
                placeholder="e.g. 4N/5D"
                value={formData.duration}
                onChange={(e) => handleChange('duration', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.duration ? 'border-red-400' : ''}`}
              />
              {errors.duration && <p className="text-red-500 text-[11px] mt-1">{errors.duration}</p>}
            </div>
            <div>
              <CustomSelect
                label="Category"
                value={formData.category}
                onChange={(val) => handleChange('category', val)}
                options={categoryOptions.map((c) => ({ value: c, label: c }))}
              />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <IndianRupee size={16} className="text-blue-600 shrink-0" /> Pricing
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Offer Price (₹) *</label>
              <input
                type="number"
                placeholder="e.g. 12999"
                value={formData.price}
                onChange={(e) => handleChange('price', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.price ? 'border-red-400' : ''}`}
              />
              {errors.price && <p className="text-red-500 text-[11px] mt-1">{errors.price}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Original Price (₹)</label>
              <input
                type="number"
                placeholder="e.g. 16999"
                value={formData.originalPrice}
                onChange={(e) => handleChange('originalPrice', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.originalPrice ? 'border-red-400' : ''}`}
              />
              {errors.originalPrice && <p className="text-red-500 text-[11px] mt-1">{errors.originalPrice}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Discount</label>
              <div className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm bg-gray-50 text-gray-600 font-semibold">
                {discountPercent() !== null ? `${discountPercent()}% OFF` : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Inclusions */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Tag size={16} className="text-blue-600 shrink-0" /> Inclusions
          </h3>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {inclusionsList.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleInclusion(item)}
                className={`px-3 py-1.5 rounded-lg text-xs border transition cursor-pointer ${
                  formData.inclusions.includes(item)
                    ? 'bg-blue-600 text-white border-blue-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Description</h3>
          <textarea
            rows={4}
            placeholder="Brief description of the package, itinerary highlights, etc."
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 resize-none bg-white"
          />
        </div>

        {/* Badge & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          <div>
            <CustomSelect
              label="Badge"
              value={formData.badge}
              onChange={(val) => handleChange('badge', val)}
              options={badgeOptions.map((b) => ({ value: b, label: b }))}
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 font-medium block mb-1.5">Status</label>
            <div className="flex items-center gap-6 mt-2">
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
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 pt-3 border-t">
          <button
            type="submit"
            className="w-full sm:w-auto bg-blue-600 text-white text-xs sm:text-sm px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-medium cursor-pointer"
          >
            Add Package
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

export default AddNewPackage