import { useState, useRef, useEffect } from 'react'
import {
  ShoppingBag, IndianRupee, Clock, XCircle,
  Search, Eye, Pencil, Trash2, Plus, X,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, ArrowRightLeft, ChevronDown
} from 'lucide-react'

const currencyFlags = { USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧', AED: '🇦🇪', SGD: '🇸🇬', AUD: '🇦🇺', CAD: '🇨🇦', THB: '🇹🇭' }

const statCardsBase = [
  { icon: ShoppingBag, label: 'Total Orders', color: 'bg-blue-600' },
  { icon: Clock, label: 'Pending Delivery', color: 'bg-orange-500' },
  { icon: IndianRupee, label: 'Total Order Value', color: 'bg-green-500' },
  { icon: XCircle, label: 'Cancelled', color: 'bg-red-500', negative: true },
]

const initialOrders = [
  { id: 1, orderId: 'FX-40012', customer: 'Rahul Sharma', orderType: 'Buy', currency: 'USD', amount: 2000, rate: 83.45, total: 166900, deliveryMode: 'Home Delivery', orderDate: '2026-08-05', status: 'Delivered' },
  { id: 2, orderId: 'FX-40013', customer: 'Priya Mehta', orderType: 'Buy', currency: 'EUR', amount: 1500, rate: 90.20, total: 135300, deliveryMode: 'Branch Pickup', orderDate: '2026-08-08', status: 'Ready for Pickup' },
  { id: 3, orderId: 'FX-40014', customer: 'Amit Verma', orderType: 'Sell', currency: 'GBP', amount: 800, rate: 105.60, total: 84480, deliveryMode: 'Branch Pickup', orderDate: '2026-08-10', status: 'Processing' },
  { id: 4, orderId: 'FX-40015', customer: 'Neha Singh', orderType: 'Buy', currency: 'AED', amount: 5000, rate: 22.70, total: 113500, deliveryMode: 'Home Delivery', orderDate: '2026-08-11', status: 'Processing' },
  { id: 5, orderId: 'FX-40016', customer: 'Suresh Kumar', orderType: 'Buy', currency: 'SGD', amount: 1000, rate: 61.30, total: 61300, deliveryMode: 'Home Delivery', orderDate: '2026-08-02', status: 'Delivered' },
  { id: 6, orderId: 'FX-40017', customer: 'Kavita Rao', orderType: 'Sell', currency: 'USD', amount: 500, rate: 83.45, total: 41725, deliveryMode: 'Branch Pickup', orderDate: '2026-08-12', status: 'Cancelled' },
  { id: 7, orderId: 'FX-40018', customer: 'Vikram Joshi', orderType: 'Buy', currency: 'AUD', amount: 1200, rate: 54.80, total: 65760, deliveryMode: 'Home Delivery', orderDate: '2026-08-13', status: 'Pending Payment' },
]

const currencyOptions = ['USD', 'EUR', 'GBP', 'AED', 'SGD', 'AUD', 'CAD', 'THB']
const orderTypeOptions = ['Buy', 'Sell']
const deliveryModeOptions = ['Home Delivery', 'Branch Pickup']
const statusOptions = ['Pending Payment', 'Processing', 'Ready for Pickup', 'Delivered', 'Cancelled']
const tabs = ['All Orders', 'Pending Payment', 'Processing', 'Delivered', 'Cancelled']
const ROWS_PER_PAGE = 5

const emptyForm = { customer: '', orderType: 'Buy', currency: 'USD', amount: '', rate: '', deliveryMode: 'Home Delivery', status: 'Pending Payment' }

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

function ForexOrders() {
  const [orders, setOrders] = useState(initialOrders)
  const [activeTab, setActiveTab] = useState('All Orders')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [modalMode, setModalMode] = useState(null)
  const [activeOrder, setActiveOrder] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const filteredOrders = orders.filter((o) => {
    if (activeTab !== 'All Orders' && o.status !== activeTab) return false
    if (searchTerm && !o.customer.toLowerCase().includes(searchTerm.toLowerCase()) && !o.orderId.toLowerCase().includes(searchTerm.toLowerCase())) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ROWS_PER_PAGE))
  const paginatedOrders = filteredOrders.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)

  const totalOrders = orders.length
  const pendingCount = orders.filter((o) => o.status === 'Processing' || o.status === 'Ready for Pickup' || o.status === 'Pending Payment').length
  const totalValue = orders.filter((o) => o.status !== 'Cancelled').reduce((sum, o) => sum + o.total, 0)
  const cancelledCount = orders.filter((o) => o.status === 'Cancelled').length

  const statCards = [
    { ...statCardsBase[0], value: totalOrders },
    { ...statCardsBase[1], value: pendingCount },
    { ...statCardsBase[2], value: `₹${(totalValue / 1000).toFixed(0)}K` },
    { ...statCardsBase[3], value: cancelledCount },
  ]

  const openView = (o) => { setActiveOrder(o); setModalMode('view') }
  const openEdit = (o) => { setActiveOrder(o); setFormData({ ...o }); setModalMode('edit') }
  const openAdd = () => { setFormData(emptyForm); setModalMode('add') }
  const closeModal = () => { setModalMode(null); setActiveOrder(null); setFormData(emptyForm) }

  const handleFormChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const handleSave = () => {
    if (!formData.customer.trim() || !formData.amount || !formData.rate) return
    const total = Number(formData.amount) * Number(formData.rate)
    const payload = { ...formData, amount: Number(formData.amount), rate: Number(formData.rate), total }

    if (modalMode === 'add') {
      const newOrder = {
        id: Date.now(),
        orderId: `FX-${40018 + orders.length + 1}`,
        orderDate: new Date().toISOString().split('T')[0],
        ...payload,
      }
      setOrders((prev) => [newOrder, ...prev])
    } else if (modalMode === 'edit' && activeOrder) {
      setOrders((prev) => prev.map((o) => (o.id === activeOrder.id ? { ...o, ...payload } : o)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setOrders((prev) => prev.filter((o) => o.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const statusBadge = (status) => {
    const map = {
      'Delivered': 'bg-green-100 text-green-600',
      'Processing': 'bg-orange-100 text-orange-600',
      'Ready for Pickup': 'bg-blue-100 text-blue-600',
      'Pending Payment': 'bg-gray-100 text-gray-600',
      'Cancelled': 'bg-red-100 text-red-600',
    }
    return map[status] || 'bg-gray-100 text-gray-500'
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

  const handleExport = () => {
    const headers = ['Order ID', 'Customer', 'Type', 'Currency', 'Amount', 'Rate', 'Total', 'Status']
    const rows = filteredOrders.map((o) => [o.orderId, o.customer, o.orderType, o.currency, o.amount, o.rate, o.total, o.status])
    const csvContent = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'forex_orders_export.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Forex Orders</h1>
          
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> New Order
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {statCards.map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className={`${stat.color} text-white p-1.5 rounded-md shrink-0`}>
                  <Icon size={13} />
                </div>
                <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">{stat.label}</p>
              </div>
              <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{stat.value}</p>
            </div>
          )
        })}
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <label className="text-[11px] text-gray-500 font-medium">Search</label>
        <div className="flex items-center gap-2 border rounded-lg px-2.5 py-1.5 mt-1 max-w-sm focus-within:border-blue-500">
          <Search size={14} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Order ID or customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="text-xs w-full outline-none min-w-0 bg-transparent"
          />
        </div>
      </div>

      {/* MOBILE: Card list */}
      <div className="sm:hidden space-y-3">
        <div className="flex items-center gap-3 text-xs overflow-x-auto scrollbar-hide pb-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setCurrentPage(1) }}
              className={`pb-1.5 border-b-2 whitespace-nowrap transition ${
                activeTab === tab ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-gray-500'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {paginatedOrders.length === 0 && <p className="text-center text-gray-400 py-6 text-xs sm:text-sm">No orders found</p>}
        {paginatedOrders.map((o) => (
          <div key={o.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5">
            <div className="flex items-start justify-between mb-2 gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{o.customer}</p>
                <p className="text-[10px] sm:text-[11px] text-gray-400 truncate">{o.orderId}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap shrink-0 ${statusBadge(o.status)}`}>
                {o.status}
              </span>
            </div>
            <div className="flex items-center gap-2 mb-2 text-xs">
              <span className={`px-2 py-0.5 rounded-full ${o.orderType === 'Buy' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>
                {o.orderType}
              </span>
              <span className="flex items-center gap-1">
                {currencyFlags[o.currency]} {o.amount} {o.currency}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span>{o.deliveryMode}</span>
              <span className="font-semibold text-gray-800">₹{o.total.toLocaleString()}</span>
            </div>
            <div className="flex justify-end gap-1 mt-3 pt-2 border-t border-gray-50 text-gray-500">
              <button onClick={() => openView(o)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                <Eye size={15} />
              </button>
              <button onClick={() => openEdit(o)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                <Pencil size={15} />
              </button>
              <button onClick={() => confirmDelete(o.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP: Table */}
      <div className="hidden sm:block bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-4 text-xs">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setCurrentPage(1) }}
                className={`pb-1.5 border-b-2 transition ${
                  activeTab === tab ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <button onClick={handleExport} className="flex items-center gap-1 border text-xs text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition">
            <Download size={13} /> Export
          </button>
        </div>

        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs sm:text-sm min-w-[750px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">Order ID</th>
                <th className="pb-2 font-normal pr-3">Customer</th>
                <th className="pb-2 font-normal pr-3">Type</th>
                <th className="pb-2 font-normal pr-3">Currency</th>
                <th className="pb-2 font-normal pr-3">Amount</th>
                <th className="pb-2 font-normal pr-3">Rate</th>
                <th className="pb-2 font-normal pr-3">Total (₹)</th>
                <th className="pb-2 font-normal pr-3">Status</th>
                <th className="pb-2 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedOrders.length === 0 && (
                <tr><td colSpan={9} className="text-center text-gray-400 py-6">No orders found</td></tr>
              )}
              {paginatedOrders.map((o) => (
                <tr key={o.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-semibold text-gray-800 whitespace-nowrap">{o.orderId}</td>
                  <td className="py-2.5 pr-3 text-gray-700 whitespace-nowrap">{o.customer}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${o.orderType === 'Buy' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>
                      {o.orderType}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">
                    {currencyFlags[o.currency]} {o.currency}
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{o.amount}</td>
                  <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">₹{o.rate}</td>
                  <td className="py-2.5 pr-3 font-medium text-gray-800 whitespace-nowrap">{o.total.toLocaleString()}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${statusBadge(o.status)}`}>{o.status}</span>
                  </td>
                  <td className="py-2.5 whitespace-nowrap">
                    <div className="flex items-center gap-1 text-gray-500">
                      <button onClick={() => openView(o)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                        <Eye size={15} />
                      </button>
                      <button onClick={() => openEdit(o)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => confirmDelete(o.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 text-xs text-gray-500">
          <p className="text-center sm:text-left">
            Showing {filteredOrders.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ROWS_PER_PAGE, filteredOrders.length)} of {filteredOrders.length} entries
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

      {/* View Modal */}
      {modalMode === 'view' && activeOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">Order Details</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <Row label="Order ID" value={activeOrder.orderId} />
              <Row label="Customer" value={activeOrder.customer} />
              <Row label="Order Type" value={activeOrder.orderType} />
              <Row label="Currency" value={`${currencyFlags[activeOrder.currency]} ${activeOrder.currency}`} />
              <Row label="Amount" value={activeOrder.amount} />
              <Row label="Rate" value={`₹${activeOrder.rate}`} />
              <Row label="Total Amount" value={`₹${activeOrder.total.toLocaleString()}`} />
              <Row label="Delivery Mode" value={activeOrder.deliveryMode} />
              <Row label="Order Date" value={formatDate(activeOrder.orderDate)} />
              <Row label="Status" value={activeOrder.status} />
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
              {modalMode === 'add' ? 'New Forex Order' : 'Edit Order'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2">
                <Field label="Customer Name *" value={formData.customer} onChange={(v) => handleFormChange('customer', v)} />
              </div>
              <CustomSelect
                label="Order Type"
                value={formData.orderType}
                onChange={(val) => handleFormChange('orderType', val)}
                options={orderTypeOptions.map((t) => ({ value: t, label: t }))}
              />
              <CustomSelect
                label="Currency"
                value={formData.currency}
                onChange={(val) => handleFormChange('currency', val)}
                options={currencyOptions.map((c) => ({ value: c, label: c }))}
              />
              <Field label="Amount *" type="number" value={formData.amount} onChange={(v) => handleFormChange('amount', v)} />
              <Field label="Rate (₹) *" type="number" value={formData.rate} onChange={(v) => handleFormChange('rate', v)} />
              <CustomSelect
                label="Delivery Mode"
                value={formData.deliveryMode}
                onChange={(val) => handleFormChange('deliveryMode', val)}
                options={deliveryModeOptions.map((d) => ({ value: d, label: d }))}
              />
              <CustomSelect
                label="Status"
                value={formData.status}
                onChange={(val) => handleFormChange('status', val)}
                options={statusOptions.map((s) => ({ value: s, label: s }))}
              />
              {formData.amount && formData.rate && (
                <div className="sm:col-span-2 bg-blue-50 rounded-lg px-3 py-2 flex items-center justify-between">
                  <span className="text-gray-600 flex items-center gap-1 text-xs"><ArrowRightLeft size={12} /> Total Amount</span>
                  <span className="font-bold text-blue-600 text-xs sm:text-sm">₹{(Number(formData.amount) * Number(formData.rate)).toLocaleString()}</span>
                </div>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Create Order' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Order?</h3>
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

export default ForexOrders