import { useState, useRef, useEffect } from 'react'
import {
  Calendar, MapPin, Plus, X, Trash2, GripVertical, Save,
  Sun, Hotel, UtensilsCrossed, Camera, Bus, ChevronDown, ChevronUp,
  CheckCircle2, Search
} from 'lucide-react'

const activityIcons = {
  Sightseeing: Camera, Hotel: Hotel, Meal: UtensilsCrossed, Transfer: Bus, Leisure: Sun,
}
const activityTypes = Object.keys(activityIcons)

const initialItineraries = [
  {
    id: 1, packageName: 'Magical Goa Beach Escape', destination: 'Goa, India', totalDays: 5,
    days: [
      { day: 1, title: 'Arrival & Beach Relaxation', activities: [
        { id: 'a1', type: 'Transfer', text: 'Airport pickup and transfer to hotel' },
        { id: 'a2', type: 'Hotel', text: 'Check-in at beach resort' },
        { id: 'a3', type: 'Leisure', text: 'Evening free at Baga Beach' },
      ]},
      { day: 2, title: 'North Goa Sightseeing', activities: [
        { id: 'a4', type: 'Meal', text: 'Breakfast at hotel' },
        { id: 'a5', type: 'Sightseeing', text: 'Visit Fort Aguada and Calangute Beach' },
        { id: 'a6', type: 'Sightseeing', text: 'Anjuna flea market visit' },
      ]},
    ],
    status: 'Published'
  },
  {
    id: 2, packageName: 'Kashmir Paradise Package', destination: 'Srinagar - Gulmarg', totalDays: 6,
    days: [
      { day: 1, title: 'Arrival in Srinagar', activities: [
        { id: 'b1', type: 'Transfer', text: 'Airport to houseboat transfer' },
        { id: 'b2', type: 'Leisure', text: 'Shikara ride on Dal Lake' },
      ]},
    ],
    status: 'Draft'
  },
]

const emptyItinerary = { packageName: '', destination: '', totalDays: '', status: 'Draft' }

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
        className="w-full flex items-center justify-between border rounded-lg px-2.5 py-1.5 text-xs sm:text-sm text-gray-700 bg-white hover:bg-gray-50 focus:border-blue-500 outline-none transition"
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

function ItineraryBuilder() {
  const [itineraries, setItineraries] = useState(initialItineraries)
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedId, setExpandedId] = useState(itineraries[0]?.id || null)

  const [modalMode, setModalMode] = useState(null)
  const [formData, setFormData] = useState(emptyItinerary)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)
  const [deleteDayInfo, setDeleteDayInfo] = useState(null)

  const filteredItineraries = itineraries.filter((it) =>
    it.packageName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    it.destination.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalItineraries = itineraries.length
  const publishedCount = itineraries.filter((it) => it.status === 'Published').length
  const totalDaysPlanned = itineraries.reduce((sum, it) => sum + it.days.length, 0)

  const openAddItinerary = () => { setFormData(emptyItinerary); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setFormData(emptyItinerary) }

  const handleCreateItinerary = () => {
    if (!formData.packageName.trim() || !formData.destination.trim()) return
    const newIt = {
      id: Date.now(),
      packageName: formData.packageName,
      destination: formData.destination,
      totalDays: Number(formData.totalDays) || 1,
      days: [{ day: 1, title: '', activities: [] }],
      status: 'Draft',
    }
    setItineraries((prev) => [newIt, ...prev])
    setExpandedId(newIt.id)
    closeModal()
  }

  const addDay = (itId) => {
    setItineraries((prev) =>
      prev.map((it) =>
        it.id === itId
          ? { ...it, days: [...it.days, { day: it.days.length + 1, title: '', activities: [] }] }
          : it
      )
    )
  }

  const confirmDeleteDay = (itId, dayIdx) => setDeleteDayInfo({ itineraryId: itId, dayIndex: dayIdx })
  const handleDeleteDay = () => {
    const { itineraryId, dayIndex } = deleteDayInfo
    setItineraries((prev) =>
      prev.map((it) => {
        if (it.id !== itineraryId) return it
        const newDays = it.days.filter((_, idx) => idx !== dayIndex).map((d, idx) => ({ ...d, day: idx + 1 }))
        return { ...it, days: newDays }
      })
    )
    setDeleteDayInfo(null)
  }

  const updateDayTitle = (itId, dayIdx, title) => {
    setItineraries((prev) =>
      prev.map((it) => {
        if (it.id !== itId) return it
        const newDays = [...it.days]
        newDays[dayIdx] = { ...newDays[dayIdx], title }
        return { ...it, days: newDays }
      })
    )
  }

  const addActivity = (itId, dayIdx, type, text) => {
    if (!text.trim()) return
    setItineraries((prev) =>
      prev.map((it) => {
        if (it.id !== itId) return it
        const newDays = [...it.days]
        newDays[dayIdx] = {
          ...newDays[dayIdx],
          activities: [...newDays[dayIdx].activities, { id: `act-${Date.now()}`, type, text }]
        }
        return { ...it, days: newDays }
      })
    )
  }

  const removeActivity = (itId, dayIdx, actId) => {
    setItineraries((prev) =>
      prev.map((it) => {
        if (it.id !== itId) return it
        const newDays = [...it.days]
        newDays[dayIdx] = {
          ...newDays[dayIdx],
          activities: newDays[dayIdx].activities.filter((a) => a.id !== actId)
        }
        return { ...it, days: newDays }
      })
    )
  }

  const toggleStatus = (itId) => {
    setItineraries((prev) =>
      prev.map((it) => it.id === itId ? { ...it, status: it.status === 'Published' ? 'Draft' : 'Published' } : it)
    )
  }

  const confirmDeleteItinerary = (id) => setDeleteConfirmId(id)
  const handleDeleteItinerary = () => {
    setItineraries((prev) => prev.filter((it) => it.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Itinerary Builder</h1>
         
        </div>
        <button
          onClick={openAddItinerary}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> New Itinerary
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><Calendar size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Itineraries</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalItineraries}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Published</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{publishedCount}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><MapPin size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Days Planned</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalDaysPlanned}</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <label className="text-[11px] text-gray-500 font-medium">Search</label>
        <div className="flex items-center gap-2 border rounded-lg px-2.5 py-1.5 mt-1 max-w-sm focus-within:border-blue-500">
          <Search size={14} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search package name or destination..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="text-xs w-full outline-none min-w-0 bg-transparent"
          />
        </div>
      </div>

      {/* Itinerary List */}
      <div className="space-y-4">
        {filteredItineraries.length === 0 && (
          <p className="text-center text-gray-400 py-10 text-xs sm:text-sm">No itineraries found</p>
        )}
        {filteredItineraries.map((it) => {
          const isExpanded = expandedId === it.id
          return (
            <div key={it.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Itinerary Header */}
              <div
                className="flex items-center justify-between p-3.5 sm:p-4 cursor-pointer hover:bg-gray-50 transition gap-2"
                onClick={() => setExpandedId(isExpanded ? null : it.id)}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Calendar size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{it.packageName}</p>
                    <p className="text-[10px] sm:text-[11px] text-gray-400 flex items-center gap-1 truncate mt-0.5">
                      <MapPin size={10} className="shrink-0" /> {it.destination} · {it.days.length} day(s) planned
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleStatus(it.id) }}
                    className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap hidden sm:inline-block cursor-pointer ${
                      it.status === 'Published' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                    }`}
                  >
                    {it.status}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); confirmDeleteItinerary(it.id) }}
                    className="p-1 text-gray-400 hover:text-red-600 rounded"
                  >
                    <Trash2 size={15} />
                  </button>
                  {isExpanded ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
                </div>
              </div>

              {/* Expanded Day-by-Day Builder */}
              {isExpanded && (
                <div className="border-t border-gray-100 p-3.5 sm:p-4 space-y-3.5 bg-gray-50/50">
                  <div className="flex justify-between items-center sm:hidden">
                    <button
                      onClick={() => toggleStatus(it.id)}
                      className={`px-2 py-0.5 rounded-full text-[10px] cursor-pointer ${
                        it.status === 'Published' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                      }`}
                    >
                      {it.status}
                    </button>
                  </div>

                  {it.days.map((day, dayIdx) => (
                    <DayCard
                      key={dayIdx}
                      itId={it.id}
                      day={day}
                      dayIdx={dayIdx}
                      canDelete={it.days.length > 1}
                      onTitleChange={updateDayTitle}
                      onAddActivity={addActivity}
                      onRemoveActivity={removeActivity}
                      onDeleteDay={confirmDeleteDay}
                    />
                  ))}

                  <button
                    onClick={() => addDay(it.id)}
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg py-2.5 sm:py-3 text-xs sm:text-sm text-gray-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/30 transition flex items-center justify-center gap-2 cursor-pointer font-medium"
                  >
                    <Plus size={16} /> Add Day {it.days.length + 1}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* New Itinerary Modal */}
      {modalMode === 'add' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-4">Create New Itinerary</h3>
            <div className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="text-[11px] text-gray-500 font-medium">Package Name *</label>
                <input
                  type="text"
                  value={formData.packageName}
                  onChange={(e) => setFormData({ ...formData, packageName: e.target.value })}
                  className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 bg-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-gray-500 font-medium">Destination *</label>
                <input
                  type="text"
                  value={formData.destination}
                  onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                  className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 bg-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-gray-500 font-medium">Estimated Total Days</label>
                <input
                  type="number"
                  value={formData.totalDays}
                  onChange={(e) => setFormData({ ...formData, totalDays: e.target.value })}
                  className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 bg-white"
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleCreateItinerary} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium cursor-pointer">
                Create & Start Building
              </button>
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200 cursor-pointer">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Itinerary Confirm */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Itinerary?</h3>
            <p className="text-xs sm:text-sm text-gray-500 mb-5">This action cannot be undone.</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <button onClick={handleDeleteItinerary} className="flex-1 bg-red-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-red-700 font-medium cursor-pointer">Delete</button>
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200 cursor-pointer">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Day Confirm */}
      {deleteDayInfo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Day?</h3>
            <p className="text-xs sm:text-sm text-gray-500 mb-5">This will remove this day and its activities.</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <button onClick={handleDeleteDay} className="flex-1 bg-red-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-red-700 font-medium cursor-pointer">Delete</button>
              <button onClick={() => setDeleteDayInfo(null)} className="flex-1 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200 cursor-pointer">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ---------- Day Card sub-component ----------
function DayCard({ itId, day, dayIdx, canDelete, onTitleChange, onAddActivity, onRemoveActivity, onDeleteDay }) {
  const [newActivityType, setNewActivityType] = useState('Sightseeing')
  const [newActivityText, setNewActivityText] = useState('')

  const handleAdd = () => {
    onAddActivity(itId, dayIdx, newActivityType, newActivityText)
    setNewActivityText('')
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-3.5 shadow-2xs">
      <div className="flex items-center justify-between mb-2 gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="bg-blue-600 text-white text-xs font-bold w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shrink-0">
            {day.day}
          </span>
          <input
            type="text"
            placeholder={`Day ${day.day} title (e.g. Arrival & Sightseeing)`}
            value={day.title}
            onChange={(e) => onTitleChange(itId, dayIdx, e.target.value)}
            className="flex-1 text-xs sm:text-sm font-medium outline-none border-b border-transparent focus:border-blue-300 min-w-0 bg-transparent"
          />
        </div>
        {canDelete && (
          <button onClick={() => onDeleteDay(itId, dayIdx)} className="text-gray-300 hover:text-red-500 p-1 shrink-0 cursor-pointer">
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {/* Activities list */}
      <div className="space-y-1.5 pl-7 sm:pl-9">
        {day.activities.length === 0 && (
          <p className="text-[11px] text-gray-400 italic">No activities added yet</p>
        )}
        {day.activities.map((act) => {
          const Icon = activityIcons[act.type] || Sun
          return (
            <div key={act.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-2.5 py-1.5 group gap-2">
              <span className="flex items-center gap-2 text-xs text-gray-700 min-w-0 flex-1">
                <Icon size={13} className="text-blue-500 shrink-0" />
                <span className="truncate">{act.text}</span>
              </span>
              <button
                onClick={() => onRemoveActivity(itId, dayIdx, act.id)}
                className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition shrink-0 p-0.5 cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          )
        })}
      </div>

      {/* Add activity row */}
      <div className="flex flex-col sm:flex-row gap-2 mt-2.5 pl-7 sm:pl-9 items-stretch sm:items-center">
        <div className="w-full sm:w-36 shrink-0">
          <CustomSelect
            value={newActivityType}
            onChange={setNewActivityType}
            placeholder="Select type"
            options={activityTypes.map((t) => ({ value: t, label: t }))}
          />
        </div>
        <input
          type="text"
          placeholder="Describe activity..."
          value={newActivityText}
          onChange={(e) => setNewActivityText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          className="flex-1 border rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-blue-500 min-w-0 bg-white"
        />
        <button
          onClick={handleAdd}
          className="bg-blue-50 text-blue-600 text-xs px-4 py-1.5 rounded-lg hover:bg-blue-100 transition flex items-center justify-center gap-1 font-medium shrink-0 cursor-pointer"
        >
          <Plus size={13} /> Add
        </button>
      </div>
    </div>
  )
}

export default ItineraryBuilder