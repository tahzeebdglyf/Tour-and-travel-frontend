import { useState, useRef, useEffect } from 'react'
import {
  Train, MapPin, Clock, AlertCircle, CheckCircle2,
  Search, Eye, X, Navigation, RefreshCw, ChevronDown
} from 'lucide-react'

const initialRunning = [
  {
    id: 1, trainNo: '12951', name: 'Mumbai Rajdhani', route: 'NDLS → BCT',
    currentStation: 'Kota Junction', nextStation: 'Ratlam Junction',
    scheduledArrival: '02:15 PM', actualArrival: '02:32 PM', delay: 17,
    progress: 42, status: 'Running'
  },
  {
    id: 2, trainNo: '12301', name: 'Howrah Rajdhani', route: 'NDLS → HWH',
    currentStation: 'Kanpur Central', nextStation: 'Allahabad Junction',
    scheduledArrival: '11:40 AM', actualArrival: '11:40 AM', delay: 0,
    progress: 28, status: 'On Time'
  },
  {
    id: 3, trainNo: '12009', name: 'Shatabdi Express', route: 'NDLS → LKO',
    currentStation: 'Kanpur Central', nextStation: 'Lucknow NR',
    scheduledArrival: '12:35 PM', actualArrival: '01:10 PM', delay: 35,
    progress: 85, status: 'Delayed'
  },
  {
    id: 4, trainNo: '12622', name: 'Tamil Nadu Express', route: 'NDLS → MAS',
    currentStation: 'Bhopal Junction', nextStation: 'Itarsi Junction',
    scheduledArrival: '05:20 AM', actualArrival: '05:20 AM', delay: 0,
    progress: 18, status: 'On Time'
  },
  {
    id: 5, trainNo: '12904', name: 'Golden Temple Mail', route: 'BCT → ASR',
    currentStation: 'Ratlam Junction', nextStation: 'Kota Junction',
    scheduledArrival: '09:15 PM', actualArrival: '10:05 PM', delay: 50,
    progress: 55, status: 'Delayed'
  },
  {
    id: 6, trainNo: '12002', name: 'Bhopal Shatabdi', route: 'NDLS → BPL',
    currentStation: 'Jhansi Junction', nextStation: 'Bhopal Junction',
    scheduledArrival: '01:45 PM', actualArrival: '01:45 PM', delay: 0,
    progress: 78, status: 'On Time'
  },
]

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

function RunningTrains() {
  const [trains, setTrains] = useState(initialRunning)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modalMode, setModalMode] = useState(null)
  const [activeTrain, setActiveTrain] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  const filteredTrains = trains.filter((t) => {
    const matchesSearch =
      t.trainNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? t.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalRunning = trains.length
  const onTimeCount = trains.filter((t) => t.status === 'On Time').length
  const delayedCount = trains.filter((t) => t.status === 'Delayed').length
  const avgDelay = trains.length > 0 ? Math.round(trains.reduce((sum, t) => sum + t.delay, 0) / trains.length) : 0

  const openView = (t) => { setActiveTrain(t); setModalMode('view') }
  const closeModal = () => { setModalMode(null); setActiveTrain(null) }

  const handleRefresh = () => {
    setRefreshing(true)
    setTimeout(() => {
      setTrains((prev) =>
        prev.map((t) => ({
          ...t,
          progress: Math.min(100, t.progress + Math.floor(Math.random() * 5)),
        }))
      )
      setRefreshing(false)
    }, 800)
  }

  const statusBadge = (status) => {
    const map = {
      'On Time': 'bg-green-100 text-green-600',
      'Delayed': 'bg-red-100 text-red-600',
      'Running': 'bg-blue-100 text-blue-600',
    }
    return map[status] || 'bg-gray-100 text-gray-500'
  }

  const progressColor = (delay) => {
    if (delay === 0) return 'bg-green-500'
    if (delay <= 20) return 'bg-orange-400'
    return 'bg-red-500'
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Running Trains</h1>
         
        </div>
        <button
          onClick={handleRefresh}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} /> Refresh Status
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md flex-shrink-0"><Train size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Running Now</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalRunning}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md flex-shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">On Time</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{onTimeCount}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-red-500 text-white p-1.5 rounded-md flex-shrink-0"><AlertCircle size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Delayed</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{delayedCount}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md flex-shrink-0"><Clock size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Avg Delay</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{avgDelay} min</p>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="text-[11px] text-gray-500 font-medium">Search</label>
          <div className="flex items-center gap-2 border rounded-lg px-2.5 py-1.5 mt-1 focus-within:border-blue-500">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search train no or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <CustomSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="All Status"
            options={[
              { value: '', label: 'All Status' },
              { value: 'On Time', label: 'On Time' },
              { value: 'Delayed', label: 'Delayed' },
            ]}
          />
        </div>
      </div>

      {/* Running Train Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
        {filteredTrains.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No running trains found</p>
        )}
        {filteredTrains.map((t) => (
          <div key={t.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-3 gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{t.name}</p>
                <p className="text-[10px] sm:text-[11px] text-gray-400">#{t.trainNo} · {t.route}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 ${statusBadge(t.status)}`}>
                {t.status}
              </span>
            </div>

            {/* Journey progress bar */}
            <div className="mb-3">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-gray-500 flex items-center gap-1"><Navigation size={11} className="shrink-0" /> Journey Progress</span>
                <span className="font-medium text-gray-700">{t.progress}%</span>
              </div>
              <div className="w-full h-1.5 bg-gray-100 rounded-full">
                <div className={`h-1.5 rounded-full ${progressColor(t.delay)}`} style={{ width: `${t.progress}%` }}></div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-600 mb-1.5 truncate">
              <MapPin size={13} className="text-blue-500 shrink-0" />
              <span className="truncate">Currently at: <strong className="text-gray-800">{t.currentStation}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-3 truncate">
              <span className="w-[13px] shrink-0" />
              <span className="truncate">Next stop: {t.nextStation}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center mb-3">
              <div className="bg-gray-50 rounded-lg py-1.5 sm:py-2">
                <p className="font-bold text-gray-800 text-xs sm:text-sm">{t.scheduledArrival}</p>
                <p className="text-[9px] text-gray-500">Scheduled</p>
              </div>
              <div className={`rounded-lg py-1.5 sm:py-2 ${t.delay > 0 ? 'bg-red-50' : 'bg-green-50'}`}>
                <p className={`font-bold text-xs sm:text-sm ${t.delay > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {t.actualArrival}
                </p>
                <p className="text-[9px] text-gray-500">{t.delay > 0 ? `+${t.delay} min` : 'On Time'}</p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-gray-50">
              <button
                onClick={() => openView(t)}
                className="flex items-center gap-1 text-xs text-blue-600 hover:underline font-medium cursor-pointer"
              >
                <Eye size={13} /> View Full Route
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeTrain && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-0.5">{activeTrain.name}</h3>
            <p className="text-xs text-gray-400 mb-4">#{activeTrain.trainNo} · {activeTrain.route}</p>

            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Current Station" value={activeTrain.currentStation} />
              <Row label="Next Station" value={activeTrain.nextStation} />
              <Row label="Journey Progress" value={`${activeTrain.progress}%`} />
              <Row label="Scheduled Arrival" value={activeTrain.scheduledArrival} />
              <Row label="Actual/Expected Arrival" value={activeTrain.actualArrival} />
              <Row label="Delay" value={activeTrain.delay > 0 ? `${activeTrain.delay} minutes` : 'On Time'} />
              <Row label="Status" value={activeTrain.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200 font-medium">Close</button>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between border-b border-gray-100 pb-1.5 gap-2">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-800 text-right">{value}</span>
    </div>
  )
}

export default RunningTrains