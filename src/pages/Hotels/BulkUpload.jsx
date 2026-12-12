import { useState, useRef } from 'react'
import {
  Upload, FileSpreadsheet, Download, CheckCircle2, AlertTriangle,
  X, Trash2, FileText
} from 'lucide-react'

const sampleTemplate = `Hotel Name,City,Country,Rating,Type,Rooms,Rate
The Oberoi,New Delhi,India,5,Luxury,220,18000
Sheraton Grand,Bangalore,India,4.5,Business,310,8500
Zostel Manali,Manali,India,3,Budget,45,1200`

function parseCSV(text) {
  const lines = text.trim().split('\n')
  const headers = lines[0].split(',').map((h) => h.trim())
  const rows = lines.slice(1).map((line, idx) => {
    const values = line.split(',').map((v) => v.trim())
    const row = { _rowNum: idx + 2 }
    headers.forEach((h, i) => { row[h] = values[i] || '' })
    return row
  })
  return { headers, rows }
}

function validateRow(row) {
  const errors = []
  if (!row['Hotel Name']) errors.push('Hotel Name missing')
  if (!row['City']) errors.push('City missing')
  if (!row['Rating'] || isNaN(Number(row['Rating'])) || Number(row['Rating']) > 5) errors.push('Invalid Rating')
  if (!row['Rooms'] || isNaN(Number(row['Rooms']))) errors.push('Invalid Rooms count')
  if (!row['Rate'] || isNaN(Number(row['Rate']))) errors.push('Invalid Rate')
  return errors
}

function BulkUpload() {
  const [fileName, setFileName] = useState('')
  const [parsedData, setParsedData] = useState(null)
  const [uploadHistory, setUploadHistory] = useState([
    { id: 1, fileName: 'goa_hotels_batch1.csv', rows: 24, success: 22, failed: 2, date: '20 Jul 2026', status: 'Completed' },
    { id: 2, fileName: 'delhi_ncr_hotels.csv', rows: 45, success: 45, failed: 0, date: '15 Jul 2026', status: 'Completed' },
    { id: 3, fileName: 'international_partners.csv', rows: 12, success: 9, failed: 3, date: '10 Jul 2026', status: 'Completed' },
  ])
  const [showSuccess, setShowSuccess] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)

  const processFile = (file) => {
    if (!file) return
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target.result
      const { headers, rows } = parseCSV(text)
      const validated = rows.map((row) => ({
        ...row,
        _errors: validateRow(row),
      }))
      setParsedData({ headers, rows: validated })
    }
    reader.readAsText(file)
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    processFile(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    const file = e.dataTransfer.files[0]
    processFile(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragActive(true)
  }

  const handleDragLeave = () => setDragActive(false)

  const removeRow = (rowNum) => {
    setParsedData((prev) => ({
      ...prev,
      rows: prev.rows.filter((r) => r._rowNum !== rowNum)
    }))
  }

  const clearUpload = () => {
    setParsedData(null)
    setFileName('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const validRows = parsedData ? parsedData.rows.filter((r) => r._errors.length === 0) : []
  const invalidRows = parsedData ? parsedData.rows.filter((r) => r._errors.length > 0) : []

  const handleConfirmImport = () => {
    if (!parsedData) return

    const newEntry = {
      id: Date.now(),
      fileName,
      rows: parsedData.rows.length,
      success: validRows.length,
      failed: invalidRows.length,
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Completed',
    }
    setUploadHistory((prev) => [newEntry, ...prev])
    setShowSuccess(true)
    clearUpload()
    setTimeout(() => setShowSuccess(false), 4000)
  }

  const downloadTemplate = () => {
    const blob = new Blob([sampleTemplate], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'hotel_bulk_upload_template.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 sm:space-y-5 mt-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Bulk Upload Hotels</h1>
        </div>
        <button
          onClick={downloadTemplate}
          className="flex items-center justify-center gap-1.5 border text-gray-600 text-xs sm:text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition w-full sm:w-auto"
        >
          <Download size={15} /> Download Sample Template
        </button>
      </div>

      {/* Success Banner */}
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>Bulk upload completed! Hotels have been added to the system. ✅</span>
          </div>
          <button onClick={() => setShowSuccess(false)} className="text-green-700 hover:text-green-900">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Upload Zone */}
      {!parsedData && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
          <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Upload CSV File</h3>
          <div
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`border-2 border-dashed rounded-lg p-6 sm:p-10 text-center cursor-pointer transition ${
              dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50/30'
            }`}
          >
            <FileSpreadsheet size={28} className="mx-auto text-gray-400 mb-2 sm:mb-3" />
            <p className="text-xs sm:text-sm text-gray-600 font-medium">Click to select a CSV file or drag and drop</p>
            <p className="text-[10px] sm:text-[11px] text-gray-400 mt-1">
              Required columns: Hotel Name, City, Country, Rating, Type, Rooms, Rate
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        </div>
      )}

      {/* Preview Table */}
      {parsedData && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 min-w-0 pr-2">
              <FileText size={16} className="text-blue-600 shrink-0" />
              <span className="font-semibold text-gray-800 text-xs sm:text-sm truncate">{fileName}</span>
            </div>
            <button onClick={clearUpload} className="text-gray-400 hover:text-red-600 shrink-0">
              <X size={18} />
            </button>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 mb-4">
            <div className="bg-gray-50 rounded-lg p-2.5 sm:p-3 text-center">
              <p className="text-base sm:text-lg font-bold text-gray-800">{parsedData.rows.length}</p>
              <p className="text-[10px] sm:text-[11px] text-gray-500">Total Rows</p>
            </div>
            <div className="bg-green-50 rounded-lg p-2.5 sm:p-3 text-center">
              <p className="text-base sm:text-lg font-bold text-green-600">{validRows.length}</p>
              <p className="text-[10px] sm:text-[11px] text-gray-500">Valid Rows</p>
            </div>
            <div className="bg-red-50 rounded-lg p-2.5 sm:p-3 text-center">
              <p className="text-base sm:text-lg font-bold text-red-600">{invalidRows.length}</p>
              <p className="text-[10px] sm:text-[11px] text-gray-500">Rows with Errors</p>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto max-h-80 overflow-y-auto border rounded-lg scrollbar-hide">
            <table className="w-full text-xs min-w-[600px]">
              <thead className="sticky top-0 bg-gray-50">
                <tr className="text-gray-500 text-left border-b">
                  <th className="p-2 font-medium">Row</th>
                  {parsedData.headers.map((h) => (
                    <th key={h} className="p-2 font-medium">{h}</th>
                  ))}
                  <th className="p-2 font-medium">Status</th>
                  <th className="p-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {parsedData.rows.map((row) => (
                  <tr key={row._rowNum} className={`border-b last:border-0 ${row._errors.length > 0 ? 'bg-red-50/50' : ''}`}>
                    <td className="p-2 text-gray-400">{row._rowNum}</td>
                    {parsedData.headers.map((h) => (
                      <td key={h} className="p-2 text-gray-700">{row[h]}</td>
                    ))}
                    <td className="p-2">
                      {row._errors.length === 0 ? (
                        <span className="flex items-center gap-1 text-green-600 text-[10px]">
                          <CheckCircle2 size={12} className="shrink-0" /> Valid
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-red-600 text-[10px]" title={row._errors.join(', ')}>
                          <AlertTriangle size={12} className="shrink-0" /> {row._errors.length} error(s)
                        </span>
                      )}
                    </td>
                    <td className="p-2">
                      <button onClick={() => removeRow(row._rowNum)} className="p-1 text-gray-400 hover:text-red-600">
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {invalidRows.length > 0 && (
            <p className="text-[10px] sm:text-[11px] text-orange-600 mt-2">
              ⚠ Rows with errors will be skipped during import. Fix your CSV and re-upload, or continue to import only valid rows.
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-2 mt-4">
            <button
              onClick={handleConfirmImport}
              disabled={validRows.length === 0}
              className="bg-blue-600 text-white text-xs sm:text-sm px-5 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed font-medium"
            >
              Import {validRows.length} Valid Hotel{validRows.length !== 1 ? 's' : ''}
            </button>
            <button
              onClick={clearUpload}
              className="border text-gray-600 text-xs sm:text-sm px-5 py-2 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Upload History */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4">
        <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-3">Upload History</h3>
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-xs min-w-[550px]">
            <thead>
              <tr className="text-gray-400 text-left border-b">
                <th className="pb-2 font-normal pr-3">File Name</th>
                <th className="pb-2 font-normal pr-3">Total Rows</th>
                <th className="pb-2 font-normal pr-3">Success</th>
                <th className="pb-2 font-normal pr-3">Failed</th>
                <th className="pb-2 font-normal pr-3">Date</th>
                <th className="pb-2 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {uploadHistory.length === 0 && (
                <tr><td colSpan={6} className="text-center text-gray-400 py-6">No uploads yet</td></tr>
              )}
              {uploadHistory.map((h) => (
                <tr key={h.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-medium text-gray-800">{h.fileName}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{h.rows}</td>
                  <td className="py-2.5 pr-3 text-green-600">{h.success}</td>
                  <td className="py-2.5 pr-3 text-red-600">{h.failed}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{h.date}</td>
                  <td className="py-2.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-green-100 text-green-600">
                      {h.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default BulkUpload