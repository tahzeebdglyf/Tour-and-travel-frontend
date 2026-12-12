import { useState, useRef, useEffect } from 'react'
import {
  IndianRupee, TrendingUp, BedDouble, Percent,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const initialRates = [
  { id: 1, hotel: 'The Leela Palace', city: 'New Delhi', roomType: 'Deluxe Room', season: 'Regular', baseRate: 12500, weekendRate: 15000, taxPercent: 12, status: 'Active' },
  { id: 2, hotel: 'The Leela Palace', city: 'New Delhi', roomType: 'Executive Suite', season: 'Regular', baseRate: 22000, weekendRate: 26000, taxPercent: 12, status: 'Active' },
  { id: 3, hotel: 'Taj Lands End', city: 'Mumbai', roomType: 'Sea View Room', season: 'Regular', baseRate: 11200, weekendRate: 13500, taxPercent: 12, status: 'Active' },
  { id: 4, hotel: 'Radisson Blu Plaza', city: 'Delhi', roomType: 'Business Room', season: 'Regular', baseRate: 7800, weekendRate: 9000, taxPercent: 12, status: 'Active' },
  { id: 5, hotel: 'Novotel Goa Resort', city: 'Goa', roomType: 'Garden View Room', season: 'Peak (Dec-Jan)', baseRate: 9500, weekendRate: 12000, taxPercent: 12, status: 'Active' },
  { id: 6, hotel: 'ibis Bengaluru City', city: 'Bangalore', roomType: 'Standard Room', season: 'Regular', baseRate: 3200, weekendRate: 3800, taxPercent: 12, status: 'Active' },
  { id: 7, hotel: 'Hotel Grand Millennium', city: 'Dubai', roomType: 'Club Room', season: 'Regular', baseRate: 15000, weekendRate: 18500, taxPercent: 5, status: 'Active' },
  { id: 8, hotel: 'OYO Flagship Hotel', city: 'Jaipur', roomType: 'Standard Room', season: 'Regular', baseRate: 1800, weekendRate: 2100, taxPercent: 12, status: 'Inactive' },
]

const seasonOptions = ['Regular', 'Peak (Dec-Jan)', 'Monsoon', 'Summer', 'Festive']
const emptyForm = {
  hotel: '', city: '', roomType: '', season: 'Regular',
  baseRate: '', weekendRate: '', taxPercent: '', status: 'Active'
}

// 🟢 Reusable Dropdown (Screen-Bounds Safe)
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
        className="w-full flex items-center justify-between mt-1 border rounded-lg px-2.5 py-2 text-xs sm:text-sm text-gray-700 bg-white hover:bg-gray-50 focus:border-blue-500 outline-none transition"
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown size={14} className={`text-gray-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-[60] max-h-40 overflow-y-auto py-1 text-xs sm:text-sm">
          <div
            onClick={() => { onChange(''); setIsOpen(false) }}
            className={`px-3 py-2 cursor-pointer hover:bg-blue-50 ${!value ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'}`}
          >
            {placeholder}
          </div>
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

function HotelRates() {
  const [rates, setRates] = useState(initialRates)
  const [searchTerm, setSearchTerm] = useState('')
  const [seasonFilter, setSeasonFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeRate, setActiveRate] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredRates = rates.filter((r) => {
    const matchesSearch =
      r.hotel.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.roomType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.city.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSeason = seasonFilter ? r.season === seasonFilter : true
    return matchesSearch && matchesSeason
  })

  const totalRates = rates.length
  const activeRates = rates.filter((r) => r.status === 'Active').length
  const avgBaseRate = rates.length > 0 ? Math.round(rates.reduce((sum, r) => sum + Number(r.baseRate), 0) / rates.length) : 0
  const peakSeasonCount = rates.filter((r) => r.season !== 'Regular').length

  const openView = (r) => { setActiveRate(r); setModalMode('view') }
  const openEdit = (r) => { setActiveRate(r); setFormData({ ...r }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveRate(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    if (!formData.hotel.trim() || !formData.roomType.trim()) return

    const payload = {
      ...formData,
      baseRate: Number(formData.baseRate) || 0,
      weekendRate: Number(formData.weekendRate) || 0,
      taxPercent: Number(formData.taxPercent) || 0,
    }

    if (modalMode === 'add') {
      setRates((prev) => [{ id: Date.now(), ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeRate) {
      setRates((prev) => prev.map((r) => (r.id === activeRate.id ? { ...r, ...payload } : r)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setRates((prev) => prev.filter((r) => r.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setRates((prev) =>
      prev.map((r) => r.id === id ? { ...r, status: r.status === 'Active' ? 'Inactive' : 'Active' } : r)
    )
  }

  const calcWithTax = (rate, taxPercent) => {
    return Math.round(rate + (rate * taxPercent) / 100)
  }

  return (
    <div className="space-y-4 sm:space-y-5 mt-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Hotel Rates</h1>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
            Dashboard <span className="mx-1">›</span> Hotel Management <span className="mx-1">›</span> Hotel Rates
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
        >
          <Plus size={16} /> Add Rate
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><BedDouble size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Total Rate Plans</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalRates}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><TrendingUp size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Active Plans</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeRates}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><IndianRupee size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Avg Base Rate</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">₹ {avgBaseRate.toLocaleString()}</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shrink-0"><Percent size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Seasonal Plans</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{peakSeasonCount}</p>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="text-[11px] text-gray-500">Search</label>
          <div className="flex items-center gap-2 border rounded-lg px-2.5 py-1.5 mt-1 focus-within:border-blue-500">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search hotel, room type, city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>

        <div className="w-full sm:w-48">
          <label className="text-[11px] text-gray-500">Season</label>
          <CustomSelect
            options={seasonOptions}
            value={seasonFilter}
            onChange={(val) => setSeasonFilter(val)}
            placeholder="All Seasons"
          />
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs min-w-[650px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">Hotel</th>
                <th className="pb-2 font-normal pr-3">Room Type</th>
                <th className="pb-2 font-normal pr-3">Season</th>
                <th className="pb-2 font-normal pr-3">Base Rate (₹)</th>
                <th className="pb-2 font-normal pr-3">Weekend Rate (₹)</th>
                <th className="pb-2 font-normal pr-3">Tax %</th>
                <th className="pb-2 font-normal pr-3">Final Rate (₹)</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRates.length === 0 && (
                <tr><td colSpan={9} className="text-center text-gray-400 py-6">No rate plans found</td></tr>
              )}
              {filteredRates.map((r) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-gray-800">{r.hotel}</p>
                    <p className="text-[10px] text-gray-400">{r.city}</p>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600">{r.roomType}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                      r.season === 'Regular' ? 'bg-gray-100 text-gray-600' : 'bg-purple-100 text-purple-600'
                    }`}>
                      {r.season}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600">{r.baseRate.toLocaleString()}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{r.weekendRate.toLocaleString()}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{r.taxPercent}%</td>
                  <td className="py-2.5 pr-3 font-medium text-gray-800">
                    {calcWithTax(r.baseRate, r.taxPercent).toLocaleString()}
                  </td>
                  <td className="py-2.5 pr-3">
                    <button
                      onClick={() => toggleStatus(r.id)}
                      className={`px-2 py-0.5 rounded-full text-[10px] cursor-pointer ${
                        r.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {r.status}
                    </button>
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-1 text-gray-500">
                      <button onClick={() => openView(r)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                        <Eye size={15} />
                      </button>
                      <button onClick={() => openEdit(r)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => confirmDelete(r.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 mt-4">
          Showing {filteredRates.length} of {rates.length} rate plans
        </p>
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeRate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Rate Plan Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Hotel" value={activeRate.hotel} />
              <Row label="City" value={activeRate.city} />
              <Row label="Room Type" value={activeRate.roomType} />
              <Row label="Season" value={activeRate.season} />
              <Row label="Base Rate" value={`₹ ${activeRate.baseRate.toLocaleString()}`} />
              <Row label="Weekend Rate" value={`₹ ${activeRate.weekendRate.toLocaleString()}`} />
              <Row label="Tax" value={`${activeRate.taxPercent}%`} />
              <Row label="Final Rate (incl. tax)" value={`₹ ${calcWithTax(activeRate.baseRate, activeRate.taxPercent).toLocaleString()}`} />
              <Row label="Status" value={activeRate.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Close</button>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">
              {modalMode === 'add' ? 'Add New Rate Plan' : 'Edit Rate Plan'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <Field label="Hotel Name *" value={formData.hotel} onChange={(v) => handleFormChange('hotel', v)} />
              <Field label="City" value={formData.city} onChange={(v) => handleFormChange('city', v)} />
              <div className="sm:col-span-2">
                <Field label="Room Type * (e.g. Deluxe Room)" value={formData.roomType} onChange={(v) => handleFormChange('roomType', v)} />
              </div>
              
              <div>
                <label className="text-[11px] text-gray-500">Season</label>
                <CustomSelect
                  options={seasonOptions}
                  value={formData.season}
                  onChange={(val) => handleFormChange('season', val)}
                />
              </div>

              <div>
                <label className="text-[11px] text-gray-500">Status</label>
                <CustomSelect
                  options={['Active', 'Inactive']}
                  value={formData.status}
                  onChange={(val) => handleFormChange('status', val)}
                />
              </div>

              <Field label="Base Rate (₹)" type="number" value={formData.baseRate} onChange={(v) => handleFormChange('baseRate', v)} />
              <Field label="Weekend Rate (₹)" type="number" value={formData.weekendRate} onChange={(v) => handleFormChange('weekendRate', v)} />
              <div className="sm:col-span-2">
                <Field label="Tax (%)" type="number" value={formData.taxPercent} onChange={(v) => handleFormChange('taxPercent', v)} />
              </div>
            </div>

            <div className="flex gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700">
                {modalMode === 'add' ? 'Add Rate Plan' : 'Save Changes'}
              </button>
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Rate Plan?</h3>
            <p className="text-xs sm:text-sm text-gray-500 mb-5">This action cannot be undone.</p>
            <div className="flex gap-2">
              <button onClick={handleDelete} className="flex-1 bg-red-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-red-700">Delete</button>
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between border-b pb-1.5">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-800">{value}</span>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="text-[11px] text-gray-500">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 text-xs sm:text-sm bg-white"
      />
    </div>
  )
}

export default HotelRates