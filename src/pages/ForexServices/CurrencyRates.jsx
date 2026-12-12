import { useState, useRef, useEffect } from 'react'
import {
  DollarSign, TrendingUp, TrendingDown, RefreshCw,
  Search, Eye, Pencil, Trash2, Plus, X, ChevronDown
} from 'lucide-react'

const currencyFlags = {
  USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧', AED: '🇦🇪', SGD: '🇸🇬',
  AUD: '🇦🇺', CAD: '🇨🇦', JPY: '🇯🇵', THB: '🇹🇭', CHF: '🇨🇭',
}

const initialRates = [
  { id: 1, code: 'USD', name: 'US Dollar', buyRate: 83.45, sellRate: 84.85, prevBuy: 83.20, prevSell: 84.60, status: 'Active' },
  { id: 2, code: 'EUR', name: 'Euro', buyRate: 90.20, sellRate: 91.75, prevBuy: 90.50, prevSell: 92.05, status: 'Active' },
  { id: 3, code: 'GBP', name: 'British Pound', buyRate: 105.60, sellRate: 107.30, prevBuy: 105.10, prevSell: 106.80, status: 'Active' },
  { id: 4, code: 'AED', name: 'UAE Dirham', buyRate: 22.70, sellRate: 23.15, prevBuy: 22.75, prevSell: 23.20, status: 'Active' },
  { id: 5, code: 'SGD', name: 'Singapore Dollar', buyRate: 61.30, sellRate: 62.50, prevBuy: 61.00, prevSell: 62.20, status: 'Active' },
  { id: 6, code: 'AUD', name: 'Australian Dollar', buyRate: 54.80, sellRate: 55.90, prevBuy: 55.10, prevSell: 56.20, status: 'Active' },
  { id: 7, code: 'CAD', name: 'Canadian Dollar', buyRate: 60.90, sellRate: 62.10, prevBuy: 60.70, prevSell: 61.90, status: 'Active' },
  { id: 8, code: 'THB', name: 'Thai Baht', buyRate: 2.30, sellRate: 2.42, prevBuy: 2.32, prevSell: 2.44, status: 'Inactive' },
]

const emptyForm = { code: '', name: '', buyRate: '', sellRate: '', status: 'Active' }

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

function CurrencyRates() {
  const [rates, setRates] = useState(initialRates)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [refreshing, setRefreshing] = useState(false)

  const [modalMode, setModalMode] = useState(null)
  const [activeRate, setActiveRate] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredRates = rates.filter((r) => {
    const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase()) || r.code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter ? r.status === statusFilter : true
    return matchesSearch && matchesStatus
  })

  const totalCurrencies = rates.length
  const activeCurrencies = rates.filter((r) => r.status === 'Active').length
  const trendingUp = rates.filter((r) => r.buyRate > r.prevBuy).length

  const openView = (r) => { setActiveRate(r); setModalMode('view') }
  const openEdit = (r) => { setActiveRate(r); setFormData({ ...r }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveRate(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const handleSave = () => {
    if (!formData.code.trim() || !formData.name.trim()) return

    const buyRate = Number(formData.buyRate) || 0
    const sellRate = Number(formData.sellRate) || 0

    if (modalMode === 'add') {
      setRates((prev) => [{
        id: Date.now(), code: formData.code.toUpperCase(), name: formData.name,
        buyRate, sellRate, prevBuy: buyRate, prevSell: sellRate, status: formData.status
      }, ...prev])
    } else if (modalMode === 'edit' && activeRate) {
      setRates((prev) => prev.map((r) =>
        r.id === activeRate.id
          ? { ...r, code: formData.code.toUpperCase(), name: formData.name, prevBuy: r.buyRate, prevSell: r.sellRate, buyRate, sellRate, status: formData.status }
          : r
      ))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setRates((prev) => prev.filter((r) => r.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setRates((prev) => prev.map((r) => r.id === id ? { ...r, status: r.status === 'Active' ? 'Inactive' : 'Active' } : r))
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setTimeout(() => {
      setRates((prev) => prev.map((r) => {
        const fluctuation = (Math.random() - 0.5) * 0.6
        const newBuy = Math.max(0.1, r.buyRate + fluctuation)
        const newSell = Math.max(0.1, r.sellRate + fluctuation)
        return { ...r, prevBuy: r.buyRate, prevSell: r.sellRate, buyRate: Number(newBuy.toFixed(2)), sellRate: Number(newSell.toFixed(2)) }
      }))
      setLastUpdated(new Date())
      setRefreshing(false)
    }, 700)
  }

  const trend = (current, prev) => {
    if (current > prev) return 'up'
    if (current < prev) return 'down'
    return 'same'
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Currency Rates</h1>
         
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={handleRefresh}
            className="flex items-center justify-center gap-1.5 border text-gray-600 text-sm px-3 py-2 rounded-lg hover:bg-gray-50 transition cursor-pointer"
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={openAdd}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium cursor-pointer"
          >
            <Plus size={16} /> Add Currency
          </button>
        </div>
      </div>

      <p className="text-[10px] sm:text-[11px] text-gray-400">
        Last updated: {lastUpdated.toLocaleTimeString('en-IN')} · All rates in ₹ (INR) per unit
      </p>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><DollarSign size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Currencies</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalCurrencies}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><DollarSign size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Active</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activeCurrencies}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shrink-0"><TrendingUp size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Trending Up</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{trendingUp}</p>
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
              placeholder="Search currency name or code..."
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
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' },
            ]}
          />
        </div>
      </div>

      {/* Currency Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {filteredRates.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No currencies found</p>
        )}
        {filteredRates.map((r) => {
          const buyTrend = trend(r.buyRate, r.prevBuy)
          const sellTrend = trend(r.sellRate, r.prevSell)
          return (
            <div key={r.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-3 gap-2">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="text-2xl sm:text-3xl shrink-0">{currencyFlags[r.code] || '🌍'}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-gray-800 text-xs sm:text-sm">{r.code}</p>
                      <p className="text-[10px] sm:text-[11px] text-gray-400 truncate">{r.name}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleStatus(r.id)}
                    className={`px-2 py-0.5 rounded-full text-[9px] whitespace-nowrap shrink-0 cursor-pointer ${
                      r.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}
                  >
                    {r.status}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-green-50 rounded-lg p-2.5">
                    <p className="text-[10px] text-gray-500 mb-0.5">We Buy</p>
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-gray-800 text-xs sm:text-sm">₹{r.buyRate.toFixed(2)}</span>
                      {buyTrend === 'up' && <TrendingUp size={12} className="text-green-600 shrink-0" />}
                      {buyTrend === 'down' && <TrendingDown size={12} className="text-red-500 shrink-0" />}
                    </div>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-2.5">
                    <p className="text-[10px] text-gray-500 mb-0.5">We Sell</p>
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-gray-800 text-xs sm:text-sm">₹{r.sellRate.toFixed(2)}</span>
                      {sellTrend === 'up' && <TrendingUp size={12} className="text-green-600 shrink-0" />}
                      {sellTrend === 'down' && <TrendingDown size={12} className="text-red-500 shrink-0" />}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50 text-gray-500">
                <span className="text-[10px] sm:text-[11px] text-gray-400">Spread: ₹{(r.sellRate - r.buyRate).toFixed(2)}</span>
                <div className="flex items-center gap-1">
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
              </div>
            </div>
          )
        })}
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activeRate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">{currencyFlags[activeRate.code] || '🌍'}</span>
              <h3 className="font-semibold text-gray-800 text-sm sm:text-base truncate">{activeRate.code} - {activeRate.name}</h3>
            </div>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Buy Rate" value={`₹${activeRate.buyRate.toFixed(2)}`} />
              <Row label="Sell Rate" value={`₹${activeRate.sellRate.toFixed(2)}`} />
              <Row label="Spread" value={`₹${(activeRate.sellRate - activeRate.buyRate).toFixed(2)}`} />
              <Row label="Previous Buy" value={`₹${activeRate.prevBuy.toFixed(2)}`} />
              <Row label="Previous Sell" value={`₹${activeRate.prevSell.toFixed(2)}`} />
              <Row label="Status" value={activeRate.status} />
            </div>
            <button onClick={closeModal} className="w-full mt-5 bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200 font-medium">Close</button>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">
              {modalMode === 'add' ? 'Add New Currency' : 'Edit Currency Rate'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <Field label="Currency Code * (e.g. USD)" value={formData.code} onChange={(v) => handleFormChange('code', v)} />
              <Field label="Currency Name * (e.g. US Dollar)" value={formData.name} onChange={(v) => handleFormChange('name', v)} />
              <Field label="Buy Rate (₹)" type="number" value={formData.buyRate} onChange={(v) => handleFormChange('buyRate', v)} />
              <Field label="Sell Rate (₹)" type="number" value={formData.sellRate} onChange={(v) => handleFormChange('sellRate', v)} />
              <div className="sm:col-span-2">
                <CustomSelect
                  label="Status"
                  value={formData.status}
                  onChange={(val) => handleFormChange('status', val)}
                  options={[
                    { value: 'Active', label: 'Active' },
                    { value: 'Inactive', label: 'Inactive' },
                  ]}
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Add Currency' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Currency?</h3>
            <p className="text-xs sm:text-sm text-gray-500 mb-5">This action cannot be undone.</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <button onClick={handleDelete} className="flex-1 bg-red-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-red-700 font-medium">Delete</button>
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
    <div className="flex justify-between border-b border-gray-100 pb-1.5 gap-2">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-800 text-right">{value}</span>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="text-[11px] text-gray-500 font-medium">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full mt-1 border rounded-lg px-2.5 py-2 outline-none focus:border-blue-500 text-xs sm:text-sm bg-white"
      />
    </div>
  )
}

export default CurrencyRates