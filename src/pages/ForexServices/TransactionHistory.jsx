import { useState, useRef, useEffect } from 'react'
import {
  Receipt, TrendingUp, TrendingDown, RotateCcw,
  Search, Eye, Download, X, Calendar,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ArrowDownCircle, ArrowUpCircle, ChevronDown
} from 'lucide-react'

const currencyFlags = { USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧', AED: '🇦🇪', SGD: '🇸🇬', AUD: '🇦🇺', CAD: '🇨🇦', THB: '🇹🇭' }

const initialTransactions = [
  { id: 1, txnId: 'TXN-50101', orderId: 'FX-40012', customer: 'Rahul Sharma', type: 'Buy', currency: 'USD', amount: 2000, rate: 83.45, total: 166900, paymentMode: 'UPI', date: '2026-08-05T10:30:00', status: 'Completed' },
  { id: 2, txnId: 'TXN-50102', orderId: 'FX-40013', customer: 'Priya Mehta', type: 'Buy', currency: 'EUR', amount: 1500, rate: 90.20, total: 135300, paymentMode: 'Card', date: '2026-08-08T14:15:00', status: 'Completed' },
  { id: 3, txnId: 'TXN-50103', orderId: 'FX-40014', customer: 'Amit Verma', type: 'Sell', currency: 'GBP', amount: 800, rate: 105.60, total: 84480, paymentMode: 'Bank Transfer', date: '2026-08-10T09:45:00', status: 'Completed' },
  { id: 4, txnId: 'TXN-50104', orderId: 'FX-40015', customer: 'Neha Singh', type: 'Buy', currency: 'AED', amount: 5000, rate: 22.70, total: 113500, paymentMode: 'UPI', date: '2026-08-11T16:20:00', status: 'Completed' },
  { id: 5, txnId: 'TXN-50105', orderId: 'FX-40016', customer: 'Suresh Kumar', type: 'Buy', currency: 'SGD', amount: 1000, rate: 61.30, total: 61300, paymentMode: 'Card', date: '2026-08-02T11:00:00', status: 'Completed' },
  { id: 6, txnId: 'TXN-50106', orderId: 'FX-40017', customer: 'Kavita Rao', type: 'Refund', currency: 'USD', amount: 500, rate: 83.45, total: 41725, paymentMode: 'UPI', date: '2026-08-12T13:10:00', status: 'Completed' },
  { id: 7, txnId: 'TXN-50107', orderId: 'FX-40018', customer: 'Vikram Joshi', type: 'Buy', currency: 'AUD', amount: 1200, rate: 54.80, total: 65760, paymentMode: 'Bank Transfer', date: '2026-08-13T08:30:00', status: 'Failed' },
  { id: 8, txnId: 'TXN-50108', orderId: 'FX-40019', customer: 'Anjali Gupta', type: 'Sell', currency: 'USD', amount: 300, rate: 83.45, total: 25035, paymentMode: 'UPI', date: '2026-08-13T15:45:00', status: 'Completed' },
]

const typeOptions = ['Buy', 'Sell', 'Refund']
const statusOptions = ['Completed', 'Failed', 'Processing']
const ROWS_PER_PAGE = 5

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

function TransactionHistory() {
  const [transactions] = useState(initialTransactions)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [activeTxn, setActiveTxn] = useState(null)

  const filteredTxns = transactions.filter((t) => {
    if (searchTerm && !t.customer.toLowerCase().includes(searchTerm.toLowerCase()) && !t.txnId.toLowerCase().includes(searchTerm.toLowerCase())) return false
    if (typeFilter && t.type !== typeFilter) return false
    if (statusFilter && t.status !== statusFilter) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filteredTxns.length / ROWS_PER_PAGE))
  const paginatedTxns = filteredTxns.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)

  const completedTxns = transactions.filter((t) => t.status === 'Completed')
  const totalBought = completedTxns.filter((t) => t.type === 'Buy').reduce((sum, t) => sum + t.total, 0)
  const totalSold = completedTxns.filter((t) => t.type === 'Sell').reduce((sum, t) => sum + t.total, 0)
  const totalRefunded = completedTxns.filter((t) => t.type === 'Refund').reduce((sum, t) => sum + t.total, 0)
  const netRevenue = totalBought - totalSold - totalRefunded

  const openView = (t) => setActiveTxn(t)
  const closeModal = () => setActiveTxn(null)

  const statusBadge = (status) => {
    const map = {
      'Completed': 'bg-green-100 text-green-600',
      'Failed': 'bg-red-100 text-red-600',
      'Processing': 'bg-orange-100 text-orange-600',
    }
    return map[status] || 'bg-gray-100 text-gray-500'
  }

  const typeBadge = (type) => {
    const map = {
      'Buy': { color: 'bg-green-50 text-green-600', icon: ArrowDownCircle },
      'Sell': { color: 'bg-orange-50 text-orange-600', icon: ArrowUpCircle },
      'Refund': { color: 'bg-blue-50 text-blue-600', icon: RotateCcw },
    }
    return map[type] || { color: 'bg-gray-50 text-gray-600', icon: Receipt }
  }

  const formatDateTime = (d) => {
    const date = new Date(d)
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' +
      date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  }

  const handleExport = () => {
    const headers = ['Txn ID', 'Order ID', 'Customer', 'Type', 'Currency', 'Amount', 'Total', 'Payment Mode', 'Date', 'Status']
    const rows = filteredTxns.map((t) => [t.txnId, t.orderId, t.customer, t.type, t.currency, t.amount, t.total, t.paymentMode, t.date, t.status])
    const csvContent = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'forex_transaction_history.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Transaction History</h1>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
            Dashboard <span className="mx-1">›</span> Forex Services <span className="mx-1">›</span> Transaction History
          </p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center justify-center gap-1.5 border text-gray-600 text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition w-full sm:w-auto font-medium cursor-pointer"
        >
          <Download size={16} /> Export Report
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><TrendingDown size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Bought</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">₹{(totalBought / 1000).toFixed(0)}K</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shrink-0"><TrendingUp size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Sold</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">₹{(totalSold / 1000).toFixed(0)}K</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-500 text-white p-1.5 rounded-md shrink-0"><RotateCcw size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Refunded</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">₹{(totalRefunded / 1000).toFixed(0)}K</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Receipt size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Net Revenue</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">₹{(netRevenue / 1000).toFixed(0)}K</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="text-[11px] text-gray-500 font-medium">Search</label>
            <div className="flex items-center gap-2 border rounded-lg px-2.5 py-2 mt-1 focus-within:border-blue-500 bg-white">
              <Search size={14} className="text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Txn ID or customer..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1) }}
                className="text-xs sm:text-sm w-full outline-none bg-transparent"
              />
            </div>
          </div>
          <div>
            <CustomSelect
              label="Type"
              value={typeFilter}
              onChange={(val) => { setTypeFilter(val); setCurrentPage(1) }}
              placeholder="All Types"
              options={[
                { value: '', label: 'All Types' },
                ...typeOptions.map((t) => ({ value: t, label: t })),
              ]}
            />
          </div>
          <div>
            <CustomSelect
              label="Status"
              value={statusFilter}
              onChange={(val) => { setStatusFilter(val); setCurrentPage(1) }}
              placeholder="All Status"
              options={[
                { value: '', label: 'All Status' },
                ...statusOptions.map((s) => ({ value: s, label: s })),
              ]}
            />
          </div>
        </div>
      </div>

      {/* MOBILE: Card list */}
      <div className="sm:hidden space-y-3">
        {paginatedTxns.length === 0 && <p className="text-center text-gray-400 py-6 text-xs sm:text-sm">No transactions found</p>}
        {paginatedTxns.map((t) => {
          const tBadge = typeBadge(t.type)
          const TIcon = tBadge.icon
          return (
            <div key={t.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5">
              <div className="flex items-start justify-between mb-2 gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{t.customer}</p>
                  <p className="text-[10px] sm:text-[11px] text-gray-400 truncate">{t.txnId}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 ${statusBadge(t.status)}`}>
                  {t.status}
                </span>
              </div>
              <div className="flex items-center gap-2 mb-2 text-xs">
                <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] ${tBadge.color}`}>
                  <TIcon size={11} className="shrink-0" /> {t.type}
                </span>
                <span className="text-xs text-gray-600 truncate">{currencyFlags[t.currency]} {t.amount} {t.currency}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span className="text-gray-400">{t.paymentMode}</span>
                <span className="font-semibold text-gray-800">₹{t.total.toLocaleString()}</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-1">{formatDateTime(t.date)}</p>
              <div className="flex justify-end mt-2 pt-2 border-t border-gray-50">
                <button onClick={() => openView(t)} className="flex items-center gap-1 text-xs text-blue-600 font-medium cursor-pointer">
                  <Eye size={13} /> View Details
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* DESKTOP: Table */}
      <div className="hidden sm:block bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs sm:text-sm min-w-[750px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">Txn ID</th>
                <th className="pb-2 font-normal pr-3">Customer</th>
                <th className="pb-2 font-normal pr-3">Type</th>
                <th className="pb-2 font-normal pr-3">Currency</th>
                <th className="pb-2 font-normal pr-3">Total (₹)</th>
                <th className="pb-2 font-normal pr-3">Payment Mode</th>
                <th className="pb-2 font-normal pr-3">Date & Time</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedTxns.length === 0 && (
                <tr><td colSpan={9} className="text-center text-gray-400 py-6">No transactions found</td></tr>
              )}
              {paginatedTxns.map((t) => {
                const tBadge = typeBadge(t.type)
                const TIcon = tBadge.icon
                return (
                  <tr key={t.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-2.5 pr-3 font-semibold text-gray-800 whitespace-nowrap">{t.txnId}</td>
                    <td className="py-2.5 pr-3 text-gray-700 whitespace-nowrap">{t.customer}</td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] w-fit ${tBadge.color}`}>
                        <TIcon size={11} className="shrink-0" /> {t.type}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">
                      {currencyFlags[t.currency]} {t.amount} {t.currency}
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-gray-800 whitespace-nowrap">{t.total.toLocaleString()}</td>
                    <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{t.paymentMode}</td>
                    <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{formatDateTime(t.date)}</td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${statusBadge(t.status)}`}>{t.status}</span>
                    </td>
                    <td className="py-2.5 whitespace-nowrap">
                      <button onClick={() => openView(t)} className="p-1 hover:bg-gray-100 rounded text-gray-500 hover:text-blue-600 cursor-pointer">
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 text-xs text-gray-500">
          <p className="text-center sm:text-left">
            Showing {filteredTxns.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ROWS_PER_PAGE, filteredTxns.length)} of {filteredTxns.length} entries
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"><ChevronsLeft size={14} /></button>
            <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"><ChevronLeft size={14} /></button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} onClick={() => setCurrentPage(page)} className={`w-7 h-7 rounded ${currentPage === page ? 'bg-blue-600 text-white' : 'border hover:bg-gray-50'}`}>
                {page}
              </button>
            ))}
            <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"><ChevronRight size={14} /></button>
            <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} className="p-1.5 border rounded hover:bg-gray-50 disabled:opacity-40"><ChevronsRight size={14} /></button>
          </div>
        </div>
      </div>

      {/* View Modal - Receipt style */}
      {activeTxn && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <div className="text-center mb-4 pb-4 border-b border-dashed border-gray-200">
              <Receipt size={28} className="mx-auto text-blue-600 mb-2" />
              <p className="font-bold text-gray-800 text-sm sm:text-base">{activeTxn.txnId}</p>
              <p className="text-[11px] text-gray-400">Order: {activeTxn.orderId}</p>
              <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] ${statusBadge(activeTxn.status)}`}>
                {activeTxn.status}
              </span>
            </div>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Customer" value={activeTxn.customer} />
              <Row label="Type" value={activeTxn.type} />
              <Row label="Currency" value={`${currencyFlags[activeTxn.currency]} ${activeTxn.currency}`} />
              <Row label="Amount" value={activeTxn.amount} />
              <Row label="Rate" value={`₹${activeTxn.rate}`} />
              <Row label="Payment Mode" value={activeTxn.paymentMode} />
              <Row label="Date & Time" value={formatDateTime(activeTxn.date)} />
            </div>
            <div className="flex items-center justify-between pt-3 mt-3 border-t border-dashed border-gray-200">
              <span className="text-xs sm:text-sm font-semibold text-gray-700">Total Amount</span>
              <span className="text-base sm:text-lg font-bold text-blue-600">₹{activeTxn.total.toLocaleString()}</span>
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

export default TransactionHistory