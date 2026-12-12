import { useState, useRef, useEffect } from 'react'
import {
  Image as ImageIcon, Upload, Building2, CheckCircle2,
  Trash2, X, Star, Search, ChevronDown
} from 'lucide-react'

const hotelsList = [
  'The Leela Palace', 'Taj Lands End', 'Radisson Blu Plaza',
  'Novotel Goa Resort', 'ibis Bengaluru City', 'Hotel Grand Millennium',
  'Marina Bay Sands', 'Hilton Garden Inn',
]

// Using placeholder images for demo purposes
const initialImages = [
  { id: 1, hotel: 'The Leela Palace', url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400', caption: 'Exterior View', isCover: true },
  { id: 2, hotel: 'The Leela Palace', url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400', caption: 'Deluxe Room', isCover: false },
  { id: 3, hotel: 'The Leela Palace', url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400', caption: 'Swimming Pool', isCover: false },
  { id: 4, hotel: 'Taj Lands End', url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400', caption: 'Sea View Room', isCover: true },
  { id: 5, hotel: 'Taj Lands End', url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400', caption: 'Lobby', isCover: false },
  { id: 6, hotel: 'Novotel Goa Resort', url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400', caption: 'Beach View', isCover: true },
  { id: 7, hotel: 'Marina Bay Sands', url: 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=400', caption: 'Rooftop Pool', isCover: true },
]

// 🟢 Custom Dropdown (Screen Bounds Safe)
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
        className="w-full flex items-center justify-between mt-1 border rounded-lg px-3 py-2 text-xs sm:text-sm text-gray-700 bg-white hover:bg-gray-50 focus:border-blue-500 outline-none transition"
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown size={14} className={`text-gray-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-[60] max-h-48 overflow-y-auto py-1 text-xs sm:text-sm">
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

function HotelImages() {
  const [images, setImages] = useState(initialImages)
  const [selectedHotel, setSelectedHotel] = useState('The Leela Palace')
  const [searchTerm, setSearchTerm] = useState('')
  const [previewImage, setPreviewImage] = useState(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)
  const [showUploadSuccess, setShowUploadSuccess] = useState(false)
  const [uploadCaption, setUploadCaption] = useState('')
  const [pendingUploads, setPendingUploads] = useState([])
  const fileInputRef = useRef(null)

  const hotelImages = images.filter((img) => img.hotel === selectedHotel)

  const filteredHotelsList = hotelsList.filter((h) =>
    h.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalImages = images.length
  const totalHotelsWithImages = [...new Set(images.map((i) => i.hotel))].length
  const currentHotelCount = hotelImages.length

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    const previews = files.map((file) => ({
      id: Date.now() + Math.random(),
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
    }))
    setPendingUploads((prev) => [...prev, ...previews])
  }

  const removePendingUpload = (id) => {
    setPendingUploads((prev) => prev.filter((p) => p.id !== id))
  }

  const handleUploadConfirm = () => {
    if (pendingUploads.length === 0) return

    const newImages = pendingUploads.map((p, idx) => ({
      id: Date.now() + idx,
      hotel: selectedHotel,
      url: p.previewUrl,
      caption: uploadCaption || 'Untitled',
      isCover: false,
    }))

    setImages((prev) => [...prev, ...newImages])
    setPendingUploads([])
    setUploadCaption('')
    setShowUploadSuccess(true)
    setTimeout(() => setShowUploadSuccess(false), 3000)
  }

  const setCoverImage = (id) => {
    setImages((prev) =>
      prev.map((img) =>
        img.hotel === selectedHotel
          ? { ...img, isCover: img.id === id }
          : img
      )
    )
  }

  const confirmDelete = (id) => setDeleteConfirmId(id)
  const handleDelete = () => {
    setImages((prev) => prev.filter((img) => img.id !== deleteConfirmId))
    setDeleteConfirmId(null)
  }

  return (
    <div className="space-y-4 sm:space-y-5 mt-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Hotel Images</h1>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
            Dashboard <span className="mx-1">›</span> Hotel Management <span className="mx-1">›</span> Hotel Images
          </p>
        </div>
      </div>

      {/* Success Banner */}
      {showUploadSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>Images uploaded successfully! ✅</span>
          </div>
          <button onClick={() => setShowUploadSuccess(false)}><X size={16} /></button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md shrink-0"><ImageIcon size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Total Images</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalImages}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3">
          <div className="flex items-center gap-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-md shrink-0"><Building2 size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Hotels with Images</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{totalHotelsWithImages}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-3 col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2">
            <div className="bg-green-500 text-white p-1.5 rounded-md shrink-0"><ImageIcon size={14} /></div>
            <p className="text-[11px] text-gray-500 truncate">Images ({selectedHotel.slice(0, 10)}...)</p>
          </div>
          <p className="font-bold text-gray-800 text-xs sm:text-sm mt-1.5">{currentHotelCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-5">
        
        {/* Mobile View: Hotel Selector Dropdown */}
        <div className="block lg:hidden bg-white rounded-xl border border-gray-100 shadow-sm p-3.5">
          <label className="text-[11px] text-gray-500">Select Hotel</label>
          <CustomSelect
            options={hotelsList}
            value={selectedHotel}
            onChange={(val) => setSelectedHotel(val || hotelsList[0])}
            placeholder="Choose Hotel"
          />
        </div>

        {/* Desktop View: Hotel List Sidebar */}
        <div className="hidden lg:block bg-white rounded-xl border border-gray-100 shadow-sm p-4 lg:col-span-1 h-fit">
          <label className="text-[11px] text-gray-500">Search Hotel</label>
          <div className="flex items-center gap-2 border rounded-lg px-2.5 py-1.5 mt-1 mb-3 focus-within:border-blue-500">
            <Search size={13} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs w-full outline-none bg-transparent"
            />
          </div>
          <div className="space-y-1 max-h-96 overflow-y-auto scrollbar-hide">
            {filteredHotelsList.map((hotel) => (
              <button
                key={hotel}
                onClick={() => setSelectedHotel(hotel)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition cursor-pointer ${
                  selectedHotel === hotel
                    ? 'bg-blue-600 text-white font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {hotel}
                <span className={`ml-1 text-[10px] ${selectedHotel === hotel ? 'text-blue-100' : 'text-gray-400'}`}>
                  ({images.filter((i) => i.hotel === hotel).length})
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Image Gallery + Upload */}
        <div className="lg:col-span-3 space-y-4 sm:space-y-5">
          {/* Upload Box */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
            <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">
              Upload Images for: <span className="text-blue-600">{selectedHotel}</span>
            </h3>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-200 rounded-lg p-4 sm:p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition"
            >
              <Upload size={22} className="mx-auto text-gray-400 mb-1.5" />
              <p className="text-xs sm:text-sm text-gray-600">Click to select images or drag and drop</p>
              <p className="text-[10px] sm:text-[11px] text-gray-400 mt-0.5">PNG, JPG up to 5MB each</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {pendingUploads.length > 0 && (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-2.5">
                  {pendingUploads.map((p) => (
                    <div key={p.id} className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border">
                      <img src={p.previewUrl} alt={p.name} className="w-full h-full object-cover" />
                      <button
                        onClick={() => removePendingUpload(p.id)}
                        className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full p-0.5"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                  <input
                    type="text"
                    placeholder="Caption (optional, applies to all)"
                    value={uploadCaption}
                    onChange={(e) => setUploadCaption(e.target.value)}
                    className="flex-1 border rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500"
                  />
                  <button
                    onClick={handleUploadConfirm}
                    className="bg-blue-600 text-white text-xs px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Upload {pendingUploads.length} Image{pendingUploads.length > 1 ? 's' : ''}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Gallery Grid */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
            <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Gallery ({hotelImages.length})</h3>

            {hotelImages.length === 0 ? (
              <p className="text-center text-gray-400 text-xs sm:text-sm py-8 sm:py-10">No images uploaded for this hotel yet</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                {hotelImages.map((img) => (
                  <div key={img.id} className="relative group rounded-lg overflow-hidden border bg-gray-50">
                    <img
                      src={img.url}
                      alt={img.caption}
                      onClick={() => setPreviewImage(img)}
                      className="w-full h-28 sm:h-32 object-cover cursor-pointer"
                    />
                    {img.isCover && (
                      <span className="absolute top-1.5 left-1.5 bg-yellow-400 text-white text-[9px] px-1.5 py-0.5 rounded-full flex items-center gap-0.5 shadow-xs">
                        <Star size={8} className="fill-white" /> Cover
                      </span>
                    )}

                    {/* Action Overlay: Desktop pe hover, Mobile pe standard visible bar */}
                    <div className="absolute inset-0 bg-black/30 lg:bg-black/0 lg:group-hover:bg-black/40 transition flex items-end justify-between p-1.5 lg:opacity-0 lg:group-hover:opacity-100">
                      <button
                        onClick={() => setCoverImage(img.id)}
                        className="bg-white/90 text-gray-700 text-[10px] p-1 rounded hover:bg-white"
                        title="Set as cover"
                      >
                        <Star size={12} className={img.isCover ? "fill-yellow-400 text-yellow-400" : ""} />
                      </button>
                      <button
                        onClick={() => confirmDelete(img.id)}
                        className="bg-white/90 text-red-600 text-[10px] p-1 rounded hover:bg-white"
                        title="Delete"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <p className="text-[10px] text-gray-500 px-1.5 py-1 truncate bg-white">{img.caption}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-2xl w-full">
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-9 right-0 text-white hover:text-gray-300"
            >
              <X size={24} />
            </button>
            <img src={previewImage.url} alt={previewImage.caption} className="w-full rounded-lg max-h-[80vh] object-contain bg-black" />
            <p className="text-white text-xs sm:text-sm text-center mt-2">{previewImage.caption}</p>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-4 sm:p-5">
            <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">Delete Image?</h3>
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

export default HotelImages