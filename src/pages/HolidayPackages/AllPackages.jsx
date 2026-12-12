import { useState, useRef, useEffect } from 'react'
import {
  MapPin, Star, Clock, Users, CheckCircle2,
  Search, Eye, Pencil, Trash2, Plus, X, TrendingUp,
  Hotel, Utensils, Camera, Bus, ImagePlus, Image as ImageIcon, ChevronDown
} from 'lucide-react'

const initialPackages = [
  {
    id: 1, title: 'Magical Goa Beach Escape', destination: 'Goa, India',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600',
    gallery: [
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600',
      'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=600',
    ],
    duration: '4N/5D', price: 12999, originalPrice: 16999, rating: 4.6, reviews: 342,
    category: 'Beach', inclusions: ['Hotel', 'Breakfast', 'Sightseeing'], bookings: 856,
    badge: 'Best Seller', status: 'Active'
  },
  {
    id: 2, title: 'Royal Rajasthan Heritage Tour', destination: 'Jaipur - Udaipur - Jodhpur',
    image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600',
    gallery: ['https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600'],
    duration: '6N/7D', price: 24999, originalPrice: 29999, rating: 4.8, reviews: 512,
    category: 'Heritage', inclusions: ['Hotel', 'All Meals', 'Cab', 'Guide'], bookings: 1240,
    badge: 'Trending', status: 'Active'
  },
  {
    id: 3, title: 'Kashmir Paradise Package', destination: 'Srinagar - Gulmarg - Pahalgam',
    image: 'https://images.unsplash.com/photo-1566837945700-30057527ade0?w=600',
    gallery: ['https://images.unsplash.com/photo-1566837945700-30057527ade0?w=600'],
    duration: '5N/6D', price: 22499, originalPrice: 27999, rating: 4.7, reviews: 289,
    category: 'Hills', inclusions: ['Hotel', 'Breakfast', 'Dinner', 'Shikara Ride'], bookings: 634,
    badge: '', status: 'Active'
  },
  {
    id: 4, title: 'Kerala Backwaters Bliss', destination: 'Munnar - Alleppey - Kochi',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600',
    gallery: ['https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600'],
    duration: '5N/6D', price: 18999, originalPrice: 23999, rating: 4.5, reviews: 198,
    category: 'Backwaters', inclusions: ['Houseboat', 'Hotel', 'Breakfast'], bookings: 421,
    badge: '', status: 'Active'
  },
  {
    id: 5, title: 'Andaman Islands Adventure', destination: 'Port Blair - Havelock',
    image: 'https://images.unsplash.com/photo-1589979481223-deb893043163?w=600',
    gallery: ['https://images.unsplash.com/photo-1589979481223-deb893043163?w=600'],
    duration: '4N/5D', price: 27999, originalPrice: 33999, rating: 4.9, reviews: 156,
    category: 'Beach', inclusions: ['Hotel', 'Ferry', 'Water Sports'], bookings: 312,
    badge: 'Premium', status: 'Active'
  },
  {
    id: 6, title: 'Himachal Snow Adventure', destination: 'Manali - Shimla',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600',
    gallery: ['https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600'],
    duration: '5N/6D', price: 15999, originalPrice: 19999, rating: 4.4, reviews: 267,
    category: 'Hills', inclusions: ['Hotel', 'Breakfast', 'Snow Activities'], bookings: 578,
    badge: '', status: 'Inactive'
  },
]

const categoryOptions = ['Beach', 'Heritage', 'Hills', 'Backwaters', 'Wildlife', 'Pilgrimage']
const inclusionIcons = { Hotel: Hotel, 'All Meals': Utensils, Breakfast: Utensils, Dinner: Utensils, Cab: Bus, Guide: Camera, 'Shikara Ride': Camera, Houseboat: Hotel, Ferry: Bus, 'Water Sports': Camera, 'Snow Activities': Camera }

const emptyForm = {
  title: '', destination: '', duration: '', price: '', originalPrice: '',
  category: 'Beach', inclusionsText: '', badge: '', status: 'Active'
}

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

function AllPackages() {
  const [packages, setPackages] = useState(initialPackages)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [activePackage, setActivePackage] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [galleryImages, setGalleryImages] = useState([])
  const [coverIndex, setCoverIndex] = useState(0)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)
  const [lightboxImage, setLightboxImage] = useState(null)
  const fileInputRef = useRef(null)

  const filteredPackages = packages.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.destination.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter ? p.category === categoryFilter : true
    const matchesStatus = statusFilter ? p.status === statusFilter : true
    return matchesSearch && matchesCategory && matchesStatus
  })

  const totalPackages = packages.length
  const activePackages = packages.filter((p) => p.status === 'Active').length
  const totalBookings = packages.reduce((sum, p) => sum + p.bookings, 0)
  const avgRating = packages.length > 0 ? (packages.reduce((sum, p) => sum + p.rating, 0) / packages.length).toFixed(1) : '0.0'

  const openView = (p) => { setActivePackage(p); setModalMode('view') }

  const openEdit = (p) => {
    setActivePackage(p)
    setFormData({
      title: p.title, destination: p.destination, duration: p.duration,
      price: p.price, originalPrice: p.originalPrice, category: p.category,
      inclusionsText: p.inclusions.join(', '), badge: p.badge, status: p.status,
    })
    setGalleryImages((p.gallery || [p.image]).map((url, i) => ({ id: `existing-${i}`, url, isNew: false })))
    setCoverIndex(0)
    setModalMode('edit')
  }

  const openAdd = () => {
    setFormData(emptyForm)
    setGalleryImages([])
    setCoverIndex(0)
    setModalMode('add')
  }

  const closeModal = () => {
    setModalMode(null)
    setActivePackage(null)
    setFormData(emptyForm)
    setGalleryImages([])
    setCoverIndex(0)
  }

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    const newImages = files.map((file) => ({
      id: `new-${Date.now()}-${Math.random()}`,
      url: URL.createObjectURL(file),
      isNew: true,
    }))
    setGalleryImages((prev) => [...prev, ...newImages])
    e.target.value = ''
  }

  const removeGalleryImage = (id) => {
    setGalleryImages((prev) => {
      const idx = prev.findIndex((img) => img.id === id)
      const updated = prev.filter((img) => img.id !== id)
      if (idx === coverIndex) setCoverIndex(0)
      else if (idx < coverIndex) setCoverIndex((c) => Math.max(0, c - 1))
      return updated
    })
  }

  const setCoverImage = (idx) => setCoverIndex(idx)

  const handleSave = () => {
    if (!formData.title.trim() || !formData.destination.trim()) return

    const galleryUrls = galleryImages.map((g) => g.url)
    const coverImage = galleryUrls[coverIndex] || galleryUrls[0] || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=600'

    const payload = {
      title: formData.title,
      destination: formData.destination,
      image: coverImage,
      gallery: galleryUrls.length > 0 ? galleryUrls : [coverImage],
      duration: formData.duration,
      price: Number(formData.price) || 0,
      originalPrice: Number(formData.originalPrice) || 0,
      category: formData.category,
      inclusions: formData.inclusionsText.split(',').map((s) => s.trim()).filter(Boolean),
      badge: formData.badge,
      status: formData.status,
    }

    if (modalMode === 'add') {
      setPackages((prev) => [{ id: Date.now(), rating: 0, reviews: 0, bookings: 0, ...payload }, ...prev])
    } else if (modalMode === 'edit' && activePackage) {
      setPackages((prev) => prev.map((p) => (p.id === activePackage.id ? { ...p, ...payload } : p)))
    }
    closeModal()
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setPackages((prev) => prev.filter((p) => p.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const toggleStatus = (id) => {
    setPackages((prev) =>
      prev.map((p) => p.id === id ? { ...p, status: p.status === 'Active' ? 'Inactive' : 'Active' } : p)
    )
  }

  const discountPercent = (price, original) => Math.round(((original - price) / original) * 100)

  const badgeColor = {
    'Best Seller': 'bg-orange-500',
    'Trending': 'bg-pink-500',
    'Premium': 'bg-purple-600',
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Holiday Packages</h1>
         
        </div>
        <button
          onClick={openAdd}
          className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto font-medium"
        >
          <Plus size={16} /> Add New Package
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><MapPin size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Packages</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalPackages}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><CheckCircle2 size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Active Packages</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{activePackages}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Users size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Total Bookings</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalBookings}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="bg-orange-500 text-white p-1.5 rounded-md shrink-0"><Star size={13} /></div>
            <p className="text-[9px] sm:text-[11px] text-gray-500 leading-tight truncate">Avg Rating</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{avgRating}</p>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="text-[11px] text-gray-500 font-medium">Search</label>
          <div className="flex items-center gap-2 border rounded-lg px-2.5 py-1.5 mt-1 focus-within:border-blue-500">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search package or destination..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
        </div>
        <div className="w-full sm:w-48">
          <CustomSelect
            label="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            placeholder="All Categories"
            options={[
              { value: '', label: 'All Categories' },
              ...categoryOptions.map((c) => ({ value: c, label: c })),
            ]}
          />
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

      {/* Package Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        {filteredPackages.length === 0 && (
          <p className="col-span-full text-center text-gray-400 py-10 text-xs sm:text-sm">No packages found</p>
        )}
        {filteredPackages.map((p) => (
          <div key={p.id} className="group bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col">
            <div className="relative h-44 sm:h-48 overflow-hidden shrink-0">
              <img
                src={p.image}
                alt={p.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent" />

              {p.badge && (
                <span className={`absolute top-3 left-3 ${badgeColor[p.badge] || 'bg-blue-600'} text-white text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md`}>
                  {p.badge === 'Trending' && <TrendingUp size={11} className="shrink-0" />} {p.badge}
                </span>
              )}

              <button
                onClick={() => toggleStatus(p.id)}
                className={`absolute top-3 right-3 text-[10px] font-medium px-2.5 py-1 rounded-full shadow-md cursor-pointer ${
                  p.status === 'Active' ? 'bg-white/90 text-green-600' : 'bg-white/90 text-red-500'
                }`}
              >
                {p.status}
              </button>

              {(p.gallery?.length || 1) > 1 && (
                <span className="absolute bottom-3 right-3 bg-black/60 text-white text-[10px] px-2 py-1 rounded-full flex items-center gap-1">
                  <ImageIcon size={10} className="shrink-0" /> {p.gallery.length}
                </span>
              )}

              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="font-bold text-sm sm:text-base leading-tight drop-shadow-md truncate">{p.title}</p>
                <p className="text-[11px] opacity-90 flex items-center gap-1 mt-0.5 drop-shadow truncate">
                  <MapPin size={10} className="shrink-0" /> {p.destination}
                </p>
              </div>
            </div>

            <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-gray-500 mb-3 gap-2">
                  <span className="flex items-center gap-1 shrink-0"><Clock size={11} className="shrink-0" /> {p.duration}</span>
                  <span className="flex items-center gap-1 text-gray-700 shrink-0">
                    <Star size={11} className="text-yellow-400 fill-yellow-400 shrink-0" /> {p.rating}
                    <span className="text-gray-400">({p.reviews})</span>
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {p.inclusions.map((inc) => {
                    const Icon = inclusionIcons[inc] || MapPin
                    return (
                      <span key={inc} className="flex items-center gap-1 bg-blue-50 text-blue-600 text-[10px] px-2 py-1 rounded-full">
                        <Icon size={10} className="shrink-0" /> {inc}
                      </span>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-end justify-between pt-2 gap-2">
                  <div>
                    <p className="text-[10px] text-gray-400">Starting from</p>
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-base sm:text-lg font-bold text-gray-800">₹{p.price.toLocaleString()}</span>
                      {p.originalPrice > p.price && (
                        <span className="text-[11px] text-gray-400 line-through">₹{p.originalPrice.toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                  {p.originalPrice > p.price && (
                    <span className="bg-red-50 text-red-600 text-[10px] font-bold px-2 py-1 rounded-lg shrink-0">
                      {discountPercent(p.price, p.originalPrice)}% OFF
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 text-gray-500">
                  <span className="flex items-center gap-1 text-[10px] sm:text-[11px] text-gray-500">
                    <Users size={12} className="shrink-0" /> {p.bookings} booked
                  </span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openView(p)} className="p-1 hover:bg-gray-100 rounded hover:text-blue-600">
                      <Eye size={15} />
                    </button>
                    <button onClick={() => openEdit(p)} className="p-1 hover:bg-gray-100 rounded hover:text-green-600">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => confirmDelete(p.id)} className="p-1 hover:bg-gray-100 rounded hover:text-red-600">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* View Modal */}
      {modalMode === 'view' && activePackage && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-3 right-3 bg-white/90 rounded-full p-1.5 text-gray-600 hover:text-gray-900 z-10 cursor-pointer"><X size={18} /></button>
            <div className="relative h-48 sm:h-56">
              <img src={activePackage.image} alt={activePackage.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="text-white font-bold text-base sm:text-lg truncate">{activePackage.title}</p>
                <p className="text-white/90 text-xs flex items-center gap-1 mt-1 truncate">
                  <MapPin size={12} className="shrink-0" /> {activePackage.destination}
                </p>
              </div>
            </div>

            {/* Gallery thumbnails */}
            {activePackage.gallery && activePackage.gallery.length > 1 && (
              <div className="flex gap-2 p-4 pb-0 overflow-x-auto scrollbar-hide">
                {activePackage.gallery.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`gallery-${i}`}
                    onClick={() => setLightboxImage(img)}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover shrink-0 cursor-pointer border hover:border-blue-400 transition"
                  />
                ))}
              </div>
            )}

            <div className="p-4 sm:p-5 space-y-2 text-xs sm:text-sm">
              <Row label="Duration" value={activePackage.duration} />
              <Row label="Category" value={activePackage.category} />
              <Row label="Price" value={`₹${activePackage.price.toLocaleString()} (was ₹${activePackage.originalPrice.toLocaleString()})`} />
              <Row label="Rating" value={`${activePackage.rating} / 5 (${activePackage.reviews} reviews)`} />
              <Row label="Inclusions" value={activePackage.inclusions.join(', ')} />
              <Row label="Total Bookings" value={activePackage.bookings} />
              <Row label="Status" value={activePackage.status} />
            </div>
            <div className="p-4 sm:p-5 pt-0">
              <button onClick={closeModal} className="w-full bg-gray-100 text-gray-700 text-xs sm:text-sm py-2 rounded-lg hover:bg-gray-200 font-medium">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox for gallery image */}
      {lightboxImage && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[70] p-4" onClick={() => setLightboxImage(null)}>
          <button onClick={() => setLightboxImage(null)} className="absolute top-4 right-4 text-white hover:text-gray-300">
            <X size={26} />
          </button>
          <img src={lightboxImage} alt="preview" className="max-w-full max-h-full rounded-lg" onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      {/* Add/Edit Modal */}
      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-5 relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            <h3 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">
              {modalMode === 'add' ? 'Add New Package' : 'Edit Package'}
            </h3>

            {/* Image Upload Section */}
            <div className="mb-4">
              <label className="text-[11px] text-gray-500 font-medium block mb-1">Package Images</label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-200 rounded-lg p-4 sm:p-5 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition"
              >
                <ImagePlus size={22} className="mx-auto text-gray-400 mb-1.5" />
                <p className="text-xs text-gray-600 font-medium">Click to upload images</p>
                <p className="text-[10px] text-gray-400 mt-0.5">Select multiple photos (JPG, PNG)</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {galleryImages.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {galleryImages.map((img, idx) => (
                    <div key={img.id} className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border group">
                      <img src={img.url} alt={`upload-${idx}`} className="w-full h-full object-cover" />
                      {coverIndex === idx && (
                        <span className="absolute top-1 left-1 bg-blue-600 text-white text-[8px] px-1.5 py-0.5 rounded-full">
                          Cover
                        </span>
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100">
                        {coverIndex !== idx && (
                          <button
                            type="button"
                            onClick={() => setCoverImage(idx)}
                            className="bg-white/90 text-gray-700 p-1 rounded hover:bg-white"
                            title="Set as cover"
                          >
                            <Star size={11} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(img.id)}
                          className="bg-white/90 text-red-600 p-1 rounded hover:bg-white"
                          title="Remove"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="sm:col-span-2">
                <Field label="Package Title *" value={formData.title} onChange={(v) => handleFormChange('title', v)} />
              </div>
              <div className="sm:col-span-2">
                <Field label="Destination *" value={formData.destination} onChange={(v) => handleFormChange('destination', v)} />
              </div>
              <Field label="Duration (e.g. 4N/5D)" value={formData.duration} onChange={(v) => handleFormChange('duration', v)} />
              
              <CustomSelect
                label="Category"
                value={formData.category}
                onChange={(val) => handleFormChange('category', val)}
                options={categoryOptions.map((c) => ({ value: c, label: c }))}
              />

              <Field label="Price (₹)" type="number" value={formData.price} onChange={(v) => handleFormChange('price', v)} />
              <Field label="Original Price (₹)" type="number" value={formData.originalPrice} onChange={(v) => handleFormChange('originalPrice', v)} />
              
              <CustomSelect
                label="Badge (optional)"
                value={formData.badge}
                onChange={(val) => handleFormChange('badge', val)}
                placeholder="None"
                options={[
                  { value: '', label: 'None' },
                  { value: 'Best Seller', label: 'Best Seller' },
                  { value: 'Trending', label: 'Trending' },
                  { value: 'Premium', label: 'Premium' },
                ]}
              />

              <CustomSelect
                label="Status"
                value={formData.status}
                onChange={(val) => handleFormChange('status', val)}
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                ]}
              />

              <div className="sm:col-span-2">
                <Field label="Inclusions (comma separated, e.g. Hotel, Breakfast, Cab)" value={formData.inclusionsText} onChange={(v) => handleFormChange('inclusionsText', v)} />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white text-xs sm:text-sm py-2 rounded-lg hover:bg-blue-700 font-medium">
                {modalMode === 'add' ? 'Add Package' : 'Save Changes'}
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
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Package?</h3>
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

export default AllPackages