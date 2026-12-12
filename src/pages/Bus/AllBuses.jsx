import { useState, useRef, useEffect } from 'react'
import {
  Bus, MapPin, Users, IndianRupee, XCircle, Sofa,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown,
  LayoutGrid, List, Wifi, Zap, Snowflake, Tv
} from 'lucide-react'

const statCardsBase = [
  { icon: Bus, label: 'Total Routes', change: '+9.15%', color: 'bg-blue-600' },
  { icon: MapPin, label: 'Active Routes', change: '+6.85%', color: 'bg-green-500' },
  { icon: Users, label: 'Bus Operators', change: '+3.20%', color: 'bg-orange-500' },
  { icon: IndianRupee, label: 'Total Revenue (Today)', change: '+14.60%', color: 'bg-purple-600' },
  { icon: XCircle, label: 'Cancelled Bookings', change: '-4.10%', color: 'bg-red-500', negative: true },
]

const initialBuses = [
  { id: 1, route: 'DEL → JAI', cities: 'Delhi → Jaipur', operator: 'RedLine Travels', busType: 'AC Sleeper', duration: '5h 30m', totalSeats: 40, bookedSeats: 32, fare: 850, amenities: ['WiFi', 'Charging', 'AC'], status: 'Active' },
  { id: 2, route: 'BOM → PUN', cities: 'Mumbai → Pune', operator: 'Shivneri Express', busType: 'AC Seater', duration: '3h 15m', totalSeats: 45, bookedSeats: 40, fare: 450, amenities: ['AC', 'Charging'], status: 'Active' },
  { id: 3, route: 'BLR → CHE', cities: 'Bangalore → Chennai', operator: 'KPN Travels', busType: 'AC Sleeper', duration: '6h 45m', totalSeats: 36, bookedSeats: 18, fare: 950, amenities: ['WiFi', 'AC', 'TV'], status: 'Active' },
  { id: 4, route: 'DEL → CHD', cities: 'Delhi → Chandigarh', operator: 'Zingbus', busType: 'AC Seater', duration: '4h 00m', totalSeats: 42, bookedSeats: 42, fare: 550, amenities: ['WiFi', 'Charging', 'AC'], status: 'Active' },
  { id: 5, route: 'HYD → VIZ', cities: 'Hyderabad → Vizag', operator: 'Orange Travels', busType: 'Non-AC Sleeper', duration: '9h 30m', totalSeats: 38, bookedSeats: 10, fare: 700, amenities: ['Charging'], status: 'Inactive' },
  { id: 6, route: 'AMD → UDR', cities: 'Ahmedabad → Udaipur', operator: 'Patel Travels', busType: 'AC Sleeper', duration: '5h 00m', totalSeats: 40, bookedSeats: 25, fare: 650, amenities: ['WiFi', 'AC'], status: 'Active' },
]

const busTypeOptions = ['AC Sleeper', 'AC Seater', 'Non-AC Sleeper', 'Non-AC Seater']
const amenityIcons = { WiFi: Wifi, Charging: Zap, AC: Snowflake, TV: Tv }

const emptyForm = {
  route: '', cities: '', operator: '', busType: 'AC Seater', duration: '',
  totalSeats: '', bookedSeats: '0', fare: '', amenities: [], status: 'Active'
}

// 🟢 Reusable Dropdown Component (Screen Bounds Safe)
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

function AllBuses() {
  const [buses, setBuses] = useState(initialBuses)
  const [viewMode, setViewMode] = useState('cards') // 'cards' | 'table'
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activeBus, setActiveBus] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredBuses = buses.filter((b) => {
    const matchesSearch =
      b.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.operator.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.cities.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? b.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalRoutes = buses.length
  const activeRoutes = buses.filter((b) => b.status === 'Active').length
  const uniqueOperators = [...new Set(buses.map((b) => b.operator))].length

  const statCards = [
    { ...statCardsBase[0], value: totalRoutes.toString() },
    { ...statCardsBase[1], value: activeRoutes.toString() },
    { ...statCardsBase[2], value: uniqueOperators.toString() },
    { ...statCardsBase[3], value: '₹ 22,45,600' },
    { ...statCardsBase[4], value: '48' },
  ]

  const openView = (b) => { setActiveBus(b); setModalMode('view') }
  const openEdit = (b) => { setActiveBus(b); setFormData({ ...b }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveBus(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const toggleAmenity = (amenity) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  const handleSave = () => {
    if (!formData.route.trim() || !formData.operator.trim()) return

    const payload = {
      ...formData,
      totalSeats: Number(formData.totalSeats) || 0,
      bookedSeats: Number(formData.bookedSeats) || 0,
      fare: Number(formData.fare) || 0,
    }

    if (modalMode === 'add') {
      setBuses((prev) => [{ id: Date.now(), ...payload }, ...prev])
    } else if (modalMode === 'edit' && activeBus) {
      setBuses((prev) => prev.map((b) => (b.id === activeBus.id ? { ...b, ...payload } : b)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setBuses((prev) => prev.filter((b) => b.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const occupancyPercent = (booked, total) => Math.round((booked / total) * 100)
  const occupancyColor = (percent) => {
    if (percent >= 90) return 'bg-red-500'
    if (percent >= 60) return 'bg-orange-400'
    return 'bg-green-500'
  }

  const operatorColors = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500', 'bg-teal-500', 'bg-indigo-500']
  const getOperatorColor = (name) => operatorColors[name.length % operatorColors.length]

  return (
    <div className="space-y-4 sm:space-y-5 mt-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Bus Management</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
        >
          <Plus size={16} /> Add Bus Route
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {statCards.map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
              <div className="flex items-center gap-2">
                <div className={`${stat.color} text-white p-1.5 rounded-md shrink-0`}>
                  <Icon size={14} />
                </div>
                <p className="text-[11px] text-gray-500 leading-tight truncate">{stat.label}</p>
              </div>
              <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{stat.value}</p>
              <p className={`text-[10px] mt-0.5 ${stat.negative ? 'text-red-500' : 'text-green-500'}`}>
                {stat.change} <span className="text-gray-400 hidden xs:inline">vs last month</span>
              </p>
            </div>
          )
        })}
      </div>

      {/* Search + Filter + View Toggle */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end justify-between">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end flex-1">
          <div className="flex-1">
            <label className="text-[11px] text-gray-500">Search</label>
            <div className="flex items-center gap-2 border rounded-lg px-2.5 py-1.5 mt-1 focus-within:border-blue-500">
              <Search size={14} className="text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Search route, operator, cities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="text-xs w-full outline-none bg-transparent"
              />
            </div>
          </div>

          <div className="w-full sm:w-48">
            <label className="text-[11px] text-gray-500">Status</label>
            <CustomSelect
              options={['Active', 'Inactive']}
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              placeholder="All Status"
            />
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex items-center justify-end gap-1 bg-gray-100 rounded-lg p-1 self-start sm:self-end">
          <button
            onClick={() => setViewMode('cards')}
            className={`p-1.5 rounded-md transition ${viewMode === 'cards' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
            title="Card view"
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-md transition ${viewMode === 'table' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
            title="Table view"
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {/* CARD VIEW */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
          {filteredBuses.length === 0 && (
            <p className="col-span-full text-center text-gray-400 text-xs sm:text-sm py-10">No bus routes found</p>
          )}
          {filteredBuses.map((b) => {
            const occ = occupancyPercent(b.bookedSeats, b.totalSeats)
            return (
              <div key={b.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition">
                {/* Card Header */}
                <div className="p-3.5 sm:p-4 pb-3 border-b border-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full ${getOperatorColor(b.operator)} text-white flex items-center justify-center font-bold text-xs shrink-0`}>
                      {b.operator.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                      b.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      {b.status}
                    </span>
                  </div>
                  <p className="font-bold text-gray-800 text-xs sm:text-sm">{b.route}</p>
                  <p className="text-[10px] sm:text-[11px] text-gray-400">{b.cities}</p>
                  <p className="text-[10px] sm:text-[11px] text-gray-500 mt-1">{b.operator} · {b.busType}</p>
                </div>

                {/* Card Body */}
                <div className="p-3.5 sm:p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Duration</span>
                    <span className="font-medium text-gray-800">{b.duration}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Fare</span>
                    <span className="font-bold text-blue-600">₹ {b.fare}</span>
                  </div>

                  {/* Occupancy bar */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-gray-500 flex items-center gap-1"><Sofa size={12} className="shrink-0" /> Occupancy</span>
                      <span className="font-medium text-gray-700">{b.bookedSeats}/{b.totalSeats} ({occ}%)</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full">
                      <div className={`h-1.5 rounded-full ${occupancyColor(occ)}`} style={{ width: `${occ}%` }}></div>
                    </div>
                  </div>

                  {/* Amenities */}
                  <div className="flex flex-wrap gap-1.5">
                    {b.amenities.map((a) => {
                      const AIcon = amenityIcons[a] || Bus
                      return (
                        <span key={a} className="flex items-center gap-1 bg-blue-50 text-blue-600 text-[10px] px-2 py-0.5 rounded-full">
                          <AIcon size={10} className="shrink-0" /> {a}
                        </span>
                      )
                    })}
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex items-center justify-end gap-1 px-3 py-2 bg-gray-50 border-t border-gray-100">
                  <button onClick={() => openView(b)} className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-blue-600">
                    <Eye size={15} />
                  </button>
                  <button onClick={() => openEdit(b)} className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-green-600">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => confirmDelete(b.id)} className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
          <div className="overflow-x-auto scrollbar-hide">
            <table className="w-full text-xs min-w-[650px]">
              <thead>
                <tr className="text-gray-400 text-left border-b">
                  <th className="pb-2 font-normal pr-3">Route</th>
                  <th className="pb-2 font-normal pr-3">Operator</th>
                  <th className="pb-2 font-normal pr-3">Bus Type</th>
                  <th className="pb-2 font-normal pr-3">Duration</th>
                  <th className="pb-2 font-normal pr-3">Occupancy</th>
                  <th className="pb-2 font-normal pr-3">Fare (₹)</th>
                  <th className="pb-2 font-normal pr-3">Status</th>
                  <th className="pb-2 font-normal">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredBuses.length === 0 && (
                  <tr><td colSpan={8} className="text-center text-gray-400 py-6">No bus routes found</td></tr>
                )}
                {filteredBuses.map((b) => {
                  const occ = occupancyPercent(b.bookedSeats, b.totalSeats)
                  return (
                    <tr key={b.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-gray-800">{b.route}</p>
                        <p className="text-[10px] text-gray-400">{b.cities}</p>
                      </td>
                      <td className="py-2.5 pr-3 text-gray-600">{b.operator}</td>
                      <td className="py-2.5 pr-3 text-gray-600">{b.busType}</td>
                      <td className="py-2.5 pr-3 text-gray-600">{b.duration}</td>
                      <td className="py-2.5 pr-3 w-32">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-gray-100 rounded-full">
                            <div className={`h-1.5 rounded-full ${occupancyColor(occ)}`} style={{ width: `${occ}%` }}></div>
                          </div>
                          <span className="text-[10px] text-gray-500">{occ}%</span>
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-gray-800">{b.fare}</td>
                      <td className="py-2.5 pr-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                          b.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                        }`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <div className="flex items-center gap-1 text-gray-500">
                          <button onClick={() => openView(b)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                            <Eye size={15} />
                          </button>
                          <button onClick={() => openEdit(b)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                            <Pencil size={15} />
                          </button>
                          <button onClick={() => confirmDelete(b.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500 mt-4">
            Showing {filteredBuses.length} of {buses.length} bus routes
          </p>
        </div>
      )}

      {/* View Modal */}
      {modalMode === 'view' && activeBus && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Bus Route Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Route" value={activeBus.route} />
              <Row label="Cities" value={activeBus.cities} />
              <Row label="Operator" value={activeBus.operator} />
              <Row label="Bus Type" value={activeBus.busType} />
              <Row label="Duration" value={activeBus.duration} />
              <Row label="Total Seats" value={activeBus.totalSeats} />
              <Row label="Booked Seats" value={activeBus.bookedSeats} />
              <Row label="Fare" value={`₹ ${activeBus.fare}`} />
              <Row label="Amenities" value={activeBus.amenities.join(', ') || 'None'} />
              <Row label="Status" value={activeBus.status} />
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
              {modalMode === 'add' ? 'Add New Bus Route' : 'Edit Bus Route'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <Field label="Route (e.g. DEL → JAI) *" value={formData.route} onChange={(v) => handleFormChange('route', v)} />
              <Field label="Cities (e.g. Delhi → Jaipur) *" value={formData.cities} onChange={(v) => handleFormChange('cities', v)} />
              <Field label="Operator *" value={formData.operator} onChange={(v) => handleFormChange('operator', v)} />
              
              <div>
                <label className="text-[11px] text-gray-500">Bus Type</label>
                <CustomSelect
                  options={busTypeOptions}
                  value={formData.busType}
                  onChange={(val) => handleFormChange('busType', val)}
                />
              </div>

              <Field label="Duration (e.g. 5h 30m)" value={formData.duration} onChange={(v) => handleFormChange('duration', v)} />
              <Field label="Fare (₹)" type="number" value={formData.fare} onChange={(v) => handleFormChange('fare', v)} />
              <Field label="Total Seats" type="number" value={formData.totalSeats} onChange={(v) => handleFormChange('totalSeats', v)} />
              <Field label="Booked Seats" type="number" value={formData.bookedSeats} onChange={(v) => handleFormChange('bookedSeats', v)} />
              
              <div className="sm:col-span-2">
                <label className="text-[11px] text-gray-500">Status</label>
                <CustomSelect
                  options={['Active', 'Inactive']}
                  value={formData.status}
                  onChange={(val) => handleFormChange('status', val)}
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="text-[11px] text-gray-500">Amenities</label>
              <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-1.5">
                {Object.keys(amenityIcons).map((amenity) => (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`px-2.5 py-1 rounded-lg text-xs border transition ${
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

            <div className="flex gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700">
                {modalMode === 'add' ? 'Add Route' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Bus Route?</h3>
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

export default AllBuses