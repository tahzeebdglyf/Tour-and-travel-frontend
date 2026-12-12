import { useState } from 'react'
import {
  Search, FileCheck, ShieldCheck, Printer, Truck, PackageCheck,
  Clock, CheckCircle2, XCircle, History, X
} from 'lucide-react'

const trackingStages = [
  { key: 'submitted', label: 'Application Submitted', icon: FileCheck },
  { key: 'verification', label: 'Document Verification', icon: FileCheck },
  { key: 'police', label: 'Police Verification', icon: ShieldCheck },
  { key: 'printing', label: 'Passport Printing', icon: Printer },
  { key: 'dispatched', label: 'Dispatched', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: PackageCheck },
]

// Simulated tracking database
const trackingDatabase = {
  'PSP-20134': {
    appId: 'PSP-20134', applicant: 'Rahul Sharma', type: 'New Passport',
    currentStage: 5, // index into trackingStages (0-based, -1 = rejected)
    rejected: false,
    history: [
      { stage: 'Application Submitted', date: '2026-07-15', note: 'Application received and logged' },
      { stage: 'Document Verification', date: '2026-07-17', note: 'All documents verified successfully' },
      { stage: 'Police Verification', date: '2026-07-25', note: 'Police verification completed' },
      { stage: 'Passport Printing', date: '2026-08-01', note: 'Passport printed and quality checked' },
      { stage: 'Dispatched', date: '2026-08-03', note: 'Dispatched via Speed Post - Tracking: SP123456789IN' },
      { stage: 'Delivered', date: '2026-08-05', note: 'Delivered to applicant address' },
    ],
  },
  'PSP-20135': {
    appId: 'PSP-20135', applicant: 'Priya Mehta', type: 'Renewal',
    currentStage: 2,
    rejected: false,
    history: [
      { stage: 'Application Submitted', date: '2026-07-28', note: 'Tatkal application received' },
      { stage: 'Document Verification', date: '2026-07-29', note: 'Documents verified' },
      { stage: 'Police Verification', date: '2026-08-02', note: 'Verification in progress at local station' },
    ],
  },
  'PSP-20138': {
    appId: 'PSP-20138', applicant: 'Suresh Kumar', type: 'Damaged/Lost',
    currentStage: -1,
    rejected: true,
    history: [
      { stage: 'Application Submitted', date: '2026-07-10', note: 'Application received' },
      { stage: 'Document Verification', date: '2026-07-12', note: 'Discrepancy found in address proof documents' },
    ],
    rejectionReason: 'Address proof document does not match current residential address. Please resubmit with valid proof.',
  },
}

const recentSearches = [
  { appId: 'PSP-20134', applicant: 'Rahul Sharma' },
  { appId: 'PSP-20135', applicant: 'Priya Mehta' },
  { appId: 'PSP-20138', applicant: 'Suresh Kumar' },
]

function StatusTracking() {
  const [appIdInput, setAppIdInput] = useState('')
  const [result, setResult] = useState(null)
  const [searching, setSearching] = useState(false)
  const [notFound, setNotFound] = useState(false)

  const handleSearch = () => {
    const cleanId = appIdInput.trim().toUpperCase()
    if (!cleanId) return

    setSearching(true)
    setResult(null)
    setNotFound(false)

    setTimeout(() => {
      const found = trackingDatabase[cleanId]
      if (found) {
        setResult(found)
      } else {
        setNotFound(true)
      }
      setSearching(false)
    }, 600)
  }

  const handleQuickSearch = (appId) => {
    setAppIdInput(appId)
    setSearching(true)
    setResult(null)
    setNotFound(false)
    setTimeout(() => {
      const found = trackingDatabase[appId]
      if (found) setResult(found)
      else setNotFound(true)
      setSearching(false)
    }, 400)
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">Status Tracking</h1>
       
      </div>

      {/* Search Box */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6">
        <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Enter Application ID</h3>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            placeholder="e.g. PSP-20134"
            value={appIdInput}
            onChange={(e) => setAppIdInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1 border rounded-lg px-3.5 py-2.5 text-xs sm:text-sm tracking-wide outline-none focus:border-blue-500 bg-white"
          />
          <button
            onClick={handleSearch}
            disabled={searching}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white text-xs sm:text-sm px-6 py-2.5 rounded-lg hover:bg-blue-700 transition disabled:opacity-60 font-medium shrink-0 cursor-pointer"
          >
            <Search size={16} /> {searching ? 'Tracking...' : 'Track Status'}
          </button>
        </div>
        <p className="text-[10px] sm:text-[11px] text-gray-400 mt-2">
          Try: PSP-20134 (Delivered), PSP-20135 (In Progress), or PSP-20138 (Rejected)
        </p>
      </div>

      {/* Not Found */}
      {notFound && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 sm:p-5 flex items-center gap-3">
          <XCircle size={22} className="text-red-500 shrink-0" />
          <div>
            <p className="font-medium text-red-700 text-xs sm:text-sm">No application found with this ID</p>
            <p className="text-[11px] sm:text-xs text-red-500 mt-0.5">Please check the Application ID and try again.</p>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6">
          {/* Header info */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-gray-100">
            <div className="min-w-0">
              <p className="font-bold text-gray-800 text-xs sm:text-sm truncate">{result.applicant}</p>
              <p className="text-[11px] text-gray-400 truncate">{result.appId} · {result.type}</p>
            </div>
            {result.rejected ? (
              <span className="bg-red-100 text-red-600 text-xs px-3 py-1 rounded-full font-medium self-start sm:self-auto shrink-0">
                Rejected
              </span>
            ) : (
              <span className="bg-blue-100 text-blue-600 text-xs px-3 py-1 rounded-full font-medium self-start sm:self-auto shrink-0">
                {result.currentStage === trackingStages.length - 1 ? 'Completed' : 'In Progress'}
              </span>
            )}
          </div>

          {/* Rejected state */}
          {result.rejected ? (
            <div className="py-5">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <XCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-red-700">Application Rejected</p>
                  <p className="text-xs text-red-600 mt-1">{result.rejectionReason}</p>
                </div>
              </div>
            </div>
          ) : (
            /* Timeline Tracker */
            <div className="py-6 overflow-x-auto scrollbar-hide">
              <div className="flex items-start min-w-[650px]">
                {trackingStages.map((stage, idx) => {
                  const Icon = stage.icon
                  const isDone = idx <= result.currentStage
                  const isCurrent = idx === result.currentStage
                  return (
                    <div key={stage.key} className="flex-1 flex flex-col items-center relative">
                      {/* Connecting line */}
                      {idx > 0 && (
                        <div
                          className={`absolute top-5 right-1/2 w-full h-0.5 -z-10 ${
                            idx <= result.currentStage ? 'bg-blue-500' : 'bg-gray-200'
                          }`}
                        />
                      )}
                      {/* Circle */}
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center relative z-10 ${
                          isDone
                            ? isCurrent
                              ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                              : 'bg-blue-500 text-white'
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        {isDone && !isCurrent ? <CheckCircle2 size={16} /> : <Icon size={15} />}
                      </div>
                      <p className={`text-[10px] sm:text-xs text-center mt-2 px-1 leading-tight ${isDone ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>
                        {stage.label}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* History log */}
          <div className="pt-4 border-t border-gray-100">
            <h4 className="text-xs font-semibold text-gray-600 mb-3 flex items-center gap-1.5">
              <History size={13} className="shrink-0" /> Tracking History
            </h4>
            <div className="space-y-3">
              {result.history.map((h, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${i === result.history.length - 1 ? 'bg-blue-600' : 'bg-gray-300'}`} />
                    {i < result.history.length - 1 && <div className="w-0.5 flex-1 bg-gray-200 mt-1" />}
                  </div>
                  <div className="pb-3 min-w-0">
                    <p className="text-xs font-medium text-gray-800">{h.stage}</p>
                    <p className="text-[10px] sm:text-[11px] text-gray-400">{formatDate(h.date)}</p>
                    <p className="text-[10px] sm:text-[11px] text-gray-500 mt-0.5">{h.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Searches */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3 flex items-center gap-2">
          <Clock size={16} className="text-gray-500 shrink-0" /> Quick Access
        </h3>
        <div className="space-y-2">
          {recentSearches.map((r, i) => (
            <button
              key={i}
              onClick={() => handleQuickSearch(r.appId)}
              className="w-full flex items-center justify-between text-left bg-gray-50 hover:bg-gray-100 rounded-lg p-3 transition cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-800 truncate">{r.appId}</p>
                <p className="text-[10px] sm:text-[11px] text-gray-500 truncate">{r.applicant}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default StatusTracking