import { useState } from 'react'
import {
  Search, Train, User, CheckCircle2, Clock, XCircle,
  MapPin, Calendar, History, X
} from 'lucide-react'

// Simulated PNR database
const pnrDatabase = {
  '2847561930': {
    pnr: '2847561930',
    trainNo: '12951',
    trainName: 'Mumbai Rajdhani',
    fromStation: 'New Delhi (NDLS)',
    toStation: 'Mumbai Central (BCT)',
    journeyDate: '05 Aug 2026',
    boardingDate: '05 Aug 2026',
    class: '3A',
    chartStatus: 'Chart Not Prepared',
    passengers: [
      { id: 1, name: 'Rahul Sharma', age: 34, gender: 'M', status: 'CNF', seat: 'B4/22 (LB)' },
      { id: 2, name: 'Priya Sharma', age: 30, gender: 'F', status: 'CNF', seat: 'B4/23 (MB)' },
    ],
    fare: 3450,
  },
  '4192837465': {
    pnr: '4192837465',
    trainNo: '12301',
    trainName: 'Howrah Rajdhani',
    fromStation: 'New Delhi (NDLS)',
    toStation: 'Howrah Jn (HWH)',
    journeyDate: '10 Aug 2026',
    boardingDate: '10 Aug 2026',
    class: '2A',
    chartStatus: 'Chart Prepared',
    passengers: [
      { id: 1, name: 'Amit Verma', age: 45, gender: 'M', status: 'CNF', seat: 'A1/12 (LB)' },
    ],
    fare: 2850,
  },
  '5738294016': {
    pnr: '5738294016',
    trainNo: '12009',
    trainName: 'Shatabdi Express',
    fromStation: 'New Delhi (NDLS)',
    toStation: 'Lucknow NR (LKO)',
    journeyDate: '02 Aug 2026',
    boardingDate: '02 Aug 2026',
    class: 'CC',
    chartStatus: 'Chart Prepared',
    passengers: [
      { id: 1, name: 'Neha Singh', age: 27, gender: 'F', status: 'RAC', seat: 'RAC 5' },
      { id: 2, name: 'Suresh Kumar', age: 52, gender: 'M', status: 'WL', seat: 'WL 12' },
    ],
    fare: 1900,
  },
}

const recentSearches = [
  { pnr: '2847561930', train: 'Mumbai Rajdhani', date: '05 Aug 2026', searchedAt: '10 min ago' },
  { pnr: '4192837465', train: 'Howrah Rajdhani', date: '10 Aug 2026', searchedAt: '2 hours ago' },
  { pnr: '9384756213', train: 'Tamil Nadu Express', date: '08 Aug 2026', searchedAt: '1 day ago' },
]

function PnrEnquiry() {
  const [pnrInput, setPnrInput] = useState('')
  const [result, setResult] = useState(null)
  const [searching, setSearching] = useState(false)
  const [notFound, setNotFound] = useState(false)
  const [history, setHistory] = useState(recentSearches)

  const handleSearch = () => {
    const cleanPnr = pnrInput.trim()
    if (!cleanPnr || cleanPnr.length !== 10) {
      setNotFound(false)
      setResult(null)
      return
    }

    setSearching(true)
    setResult(null)
    setNotFound(false)

    // Simulate API delay
    setTimeout(() => {
      const found = pnrDatabase[cleanPnr]
      if (found) {
        setResult(found)
        setHistory((prev) => [
          { pnr: found.pnr, train: found.trainName, date: found.journeyDate, searchedAt: 'Just now' },
          ...prev.filter((h) => h.pnr !== found.pnr),
        ].slice(0, 5))
      } else {
        setNotFound(true)
      }
      setSearching(false)
    }, 700)
  }

  const handleQuickSearch = (pnr) => {
    setPnrInput(pnr)
    setTimeout(() => {
      const found = pnrDatabase[pnr]
      setSearching(true)
      setResult(null)
      setNotFound(false)
      setTimeout(() => {
        if (found) setResult(found)
        else setNotFound(true)
        setSearching(false)
      }, 500)
    }, 50)
  }

  const statusBadge = (status) => {
    const map = {
      'CNF': 'bg-green-100 text-green-600',
      'RAC': 'bg-orange-100 text-orange-600',
      'WL': 'bg-red-100 text-red-600',
    }
    return map[status] || 'bg-gray-100 text-gray-500'
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">PNR Enquiry</h1>
       
      </div>

      {/* Search Box */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6">
        <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Enter 10-digit PNR Number</h3>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            maxLength={10}
            placeholder="e.g. 2847561930"
            value={pnrInput}
            onChange={(e) => setPnrInput(e.target.value.replace(/\D/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1 border rounded-lg px-3.5 py-2.5 text-xs sm:text-sm tracking-wider outline-none focus:border-blue-500 bg-white"
          />
          <button
            onClick={handleSearch}
            disabled={searching}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white text-xs sm:text-sm px-6 py-2.5 rounded-lg hover:bg-blue-700 transition disabled:opacity-60 font-medium shrink-0 cursor-pointer"
          >
            <Search size={16} /> {searching ? 'Searching...' : 'Check Status'}
          </button>
        </div>
        <p className="text-[10px] sm:text-[11px] text-gray-400 mt-2">
          Try: 2847561930, 4192837465, or 5738294016 (demo PNRs)
        </p>
      </div>

      {/* Not Found */}
      {notFound && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 sm:p-5 flex items-center gap-3">
          <XCircle size={22} className="text-red-500 shrink-0" />
          <div>
            <p className="font-medium text-red-700 text-xs sm:text-sm">No booking found for this PNR</p>
            <p className="text-[11px] sm:text-xs text-red-500 mt-0.5">Please check the PNR number and try again.</p>
          </div>
        </div>
      )}

      {/* Result Card */}
      {result && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6">
          {/* Train info header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-gray-100">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Train size={20} />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-gray-800 text-xs sm:text-sm truncate">{result.trainName}</p>
                <p className="text-[11px] text-gray-400">#{result.trainNo} · Class {result.class}</p>
              </div>
            </div>
            <span className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full self-start sm:self-auto font-medium">
              PNR: {result.pnr}
            </span>
          </div>

          {/* Journey details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-b border-gray-100 text-xs">
            <div>
              <p className="text-[10px] text-gray-400 flex items-center gap-1"><MapPin size={10} /> From</p>
              <p className="font-medium text-gray-800 mt-0.5 truncate">{result.fromStation}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 flex items-center gap-1"><MapPin size={10} /> To</p>
              <p className="font-medium text-gray-800 mt-0.5 truncate">{result.toStation}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 flex items-center gap-1"><Calendar size={10} /> Journey Date</p>
              <p className="font-medium text-gray-800 mt-0.5">{result.journeyDate}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 flex items-center gap-1"><Clock size={10} /> Chart Status</p>
              <p className="font-medium text-gray-800 mt-0.5">{result.chartStatus}</p>
            </div>
          </div>

          {/* Passenger list */}
          <div className="py-4">
            <h4 className="text-xs font-semibold text-gray-600 mb-3 flex items-center gap-1.5">
              <User size={13} /> Passenger Details
            </h4>
            <div className="space-y-2">
              {result.passengers.map((p) => (
                <div key={p.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3 gap-2">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-gray-800 truncate">{p.name}</p>
                    <p className="text-[10px] sm:text-[11px] text-gray-500">{p.age} yrs · {p.gender === 'M' ? 'Male' : 'Female'}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${statusBadge(p.status)}`}>
                      {p.status}
                    </span>
                    <p className="text-[10px] sm:text-[11px] text-gray-500 mt-1">{p.seat}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fare */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs sm:text-sm">
            <span className="text-gray-500">Total Fare Paid</span>
            <span className="font-bold text-gray-800">₹ {result.fare}</span>
          </div>
        </div>
      )}

      {/* Recent Searches */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
          <History size={16} className="text-gray-500 shrink-0" /> Recent Searches
        </h3>
        <div className="space-y-2">
          {history.map((h, i) => (
            <button
              key={i}
              onClick={() => handleQuickSearch(h.pnr)}
              className="w-full flex items-center justify-between text-left bg-gray-50 hover:bg-gray-100 rounded-lg p-3 transition cursor-pointer"
            >
              <div className="min-w-0 pr-2">
                <p className="text-xs font-medium text-gray-800 truncate">{h.pnr}</p>
                <p className="text-[10px] sm:text-[11px] text-gray-500 truncate">{h.train} · {h.date}</p>
              </div>
              <span className="text-[10px] text-gray-400 shrink-0">{h.searchedAt}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default PnrEnquiry