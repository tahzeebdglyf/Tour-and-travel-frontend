import { useState } from 'react'
import { Train, MapPin, Clock, IndianRupee, CheckCircle2, X } from 'lucide-react'

const classOptions = ['1A', '2A', '3A', 'SL', 'CC', 'EC', '2S']

const emptyForm = {
  trainNo: '',
  name: '',
  fromCity: '',
  toCity: '',
  fromStationCode: '',
  toStationCode: '',
  departureTime: '',
  arrivalTime: '',
  duration: '',
  classes: [],
  baseFare: '',
  runningDays: [],
  status: 'Active',
}

const daysList = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function AddNewTrain() {
  const [formData, setFormData] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [showSuccess, setShowSuccess] = useState(false)

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const toggleClass = (cls) => {
    setFormData((prev) => ({
      ...prev,
      classes: prev.classes.includes(cls)
        ? prev.classes.filter((c) => c !== cls)
        : [...prev.classes, cls]
    }))
  }

  const toggleDay = (day) => {
    setFormData((prev) => ({
      ...prev,
      runningDays: prev.runningDays.includes(day)
        ? prev.runningDays.filter((d) => d !== day)
        : [...prev.runningDays, day]
    }))
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.trainNo.trim()) newErrors.trainNo = 'Train number is required'
    if (!formData.name.trim()) newErrors.name = 'Train name is required'
    if (!formData.fromCity.trim()) newErrors.fromCity = 'From city is required'
    if (!formData.toCity.trim()) newErrors.toCity = 'To city is required'
    if (!formData.departureTime.trim()) newErrors.departureTime = 'Departure time is required'
    if (!formData.arrivalTime.trim()) newErrors.arrivalTime = 'Arrival time is required'
    if (!formData.baseFare || Number(formData.baseFare) <= 0) newErrors.baseFare = 'Enter a valid base fare'
    if (formData.classes.length === 0) newErrors.classes = 'Select at least one class'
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

    console.log('New Train Submitted:', {
      ...formData,
      route: `${formData.fromStationCode || formData.fromCity.slice(0, 4).toUpperCase()} → ${formData.toStationCode || formData.toCity.slice(0, 4).toUpperCase()}`,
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Add New Train</h1>
        
        </div>
      </div>

      {/* Success Banner */}
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>Train added successfully! ✅</span>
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
            <Train size={16} className="text-blue-600 shrink-0" /> Train Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Train Number *</label>
              <input
                type="text"
                placeholder="e.g. 12951"
                value={formData.trainNo}
                onChange={(e) => handleChange('trainNo', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.trainNo ? 'border-red-400' : ''}`}
              />
              {errors.trainNo && <p className="text-red-500 text-[11px] mt-1">{errors.trainNo}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Train Name *</label>
              <input
                type="text"
                placeholder="e.g. Mumbai Rajdhani"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.name ? 'border-red-400' : ''}`}
              />
              {errors.name && <p className="text-red-500 text-[11px] mt-1">{errors.name}</p>}
            </div>
          </div>
        </div>

        {/* Route Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <MapPin size={16} className="text-blue-600 shrink-0" /> Route Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">From City *</label>
              <input
                type="text"
                placeholder="e.g. Delhi"
                value={formData.fromCity}
                onChange={(e) => handleChange('fromCity', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.fromCity ? 'border-red-400' : ''}`}
              />
              {errors.fromCity && <p className="text-red-500 text-[11px] mt-1">{errors.fromCity}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">To City *</label>
              <input
                type="text"
                placeholder="e.g. Mumbai"
                value={formData.toCity}
                onChange={(e) => handleChange('toCity', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.toCity ? 'border-red-400' : ''}`}
              />
              {errors.toCity && <p className="text-red-500 text-[11px] mt-1">{errors.toCity}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">From Station Code</label>
              <input
                type="text"
                placeholder="e.g. NDLS"
                value={formData.fromStationCode}
                onChange={(e) => handleChange('fromStationCode', e.target.value)}
                className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">To Station Code</label>
              <input
                type="text"
                placeholder="e.g. BCT"
                value={formData.toStationCode}
                onChange={(e) => handleChange('toStationCode', e.target.value)}
                className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Schedule Info */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <Clock size={16} className="text-blue-600 shrink-0" /> Schedule Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Departure Time *</label>
              <input
                type="text"
                placeholder="e.g. 04:30 PM"
                value={formData.departureTime}
                onChange={(e) => handleChange('departureTime', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.departureTime ? 'border-red-400' : ''}`}
              />
              {errors.departureTime && <p className="text-red-500 text-[11px] mt-1">{errors.departureTime}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Arrival Time *</label>
              <input
                type="text"
                placeholder="e.g. 08:20 AM"
                value={formData.arrivalTime}
                onChange={(e) => handleChange('arrivalTime', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.arrivalTime ? 'border-red-400' : ''}`}
              />
              {errors.arrivalTime && <p className="text-red-500 text-[11px] mt-1">{errors.arrivalTime}</p>}
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium">Duration</label>
              <input
                type="text"
                placeholder="e.g. 15h 50m"
                value={formData.duration}
                onChange={(e) => handleChange('duration', e.target.value)}
                className="w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="text-xs text-gray-500 font-medium">Running Days</label>
            <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-1.5">
              {daysList.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-2.5 py-1 rounded-lg text-xs border transition ${
                    formData.runningDays.includes(day)
                      ? 'bg-blue-600 text-white border-blue-600 font-medium'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Class & Fare */}
        <div>
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
            <IndianRupee size={16} className="text-blue-600 shrink-0" /> Class & Fare
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 mb-4">
            <div>
              <label className="text-xs text-gray-500 font-medium">Base Fare (₹) *</label>
              <input
                type="number"
                placeholder="e.g. 1850"
                value={formData.baseFare}
                onChange={(e) => handleChange('baseFare', e.target.value)}
                className={`w-full mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 bg-white ${errors.baseFare ? 'border-red-400' : ''}`}
              />
              {errors.baseFare && <p className="text-red-500 text-[11px] mt-1">{errors.baseFare}</p>}
            </div>
          </div>

          <label className="text-xs text-gray-500 font-medium">Available Classes *</label>
          <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-1.5">
            {classOptions.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => toggleClass(cls)}
                className={`px-3 py-1.5 rounded-lg text-xs border transition ${
                  formData.classes.includes(cls)
                    ? 'bg-blue-600 text-white border-blue-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
          {errors.classes && <p className="text-red-500 text-[11px] mt-1">{errors.classes}</p>}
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
            Add Train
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

export default AddNewTrain