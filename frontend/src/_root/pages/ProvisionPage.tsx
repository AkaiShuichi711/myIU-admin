import { useRef, useState } from 'react'
import { Upload, FileSpreadsheet, CheckCircle, XCircle, AlertTriangle, Download } from 'lucide-react'
import { useProvision } from '../../lib/react-query/queriesAndMutations'
import type { ProvisionResult } from '../../types'

export default function ProvisionPage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [result, setResult] = useState<ProvisionResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { mutateAsync: provision, isPending } = useProvision()

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped?.name.endsWith('.xlsx')) { setFile(dropped); setError(null) }
    else setError('Only .xlsx files are accepted')
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (selected?.name.endsWith('.xlsx')) { setFile(selected); setError(null) }
    else setError('Only .xlsx files are accepted')
  }

  const handleUpload = async () => {
    if (!file) return
    setResult(null)
    setError(null)
    try {
      const data = await provision(file)
      setResult(data)
      setFile(null)
      if (inputRef.current) inputRef.current.value = ''
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed'
      setError(msg)
    }
  }

  const downloadTemplate = () => {
    const txt = [
      '=== Sheet: Create ===',
      'email,name,role',
      'student@iu.edu.vn,Nguyen Van A,student',
      'lecturer@iu.edu.vn,Tran Thi B,lecturer',
      '',
      '=== Sheet: Delete ===',
      'email',
      'old.user@iu.edu.vn',
    ].join('\n')
    const url = URL.createObjectURL(new Blob([txt], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'provision_template_reference.txt'
    a.click(); URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-semibold text-slate-800">User Provisioning</h1>
        <p className="text-sm text-slate-500 mt-1">
          Upload an Excel (.xlsx) file to bulk-create or deactivate users.
        </p>
      </div>

      {/* Format guide */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800 space-y-2">
        <p className="font-semibold flex items-center gap-2">
          <FileSpreadsheet className="h-4 w-4" /> Excel format
        </p>
        <div className="grid grid-cols-2 gap-4 mt-1">
          <div>
            <p className="font-medium mb-0.5">Sheet: <code className="bg-blue-100 px-1 rounded">Create</code></p>
            <p className="text-xs text-blue-700">Columns: <code>email</code>, <code>name</code>, <code>role</code> (student/lecturer)</p>
          </div>
          <div>
            <p className="font-medium mb-0.5">Sheet: <code className="bg-blue-100 px-1 rounded">Delete</code></p>
            <p className="text-xs text-blue-700">Column: <code>email</code> — deactivates the account</p>
          </div>
        </div>
        <p className="text-xs text-blue-600">Row 1 must be the header row. An email can only appear in ONE sheet per upload.</p>
        <button onClick={downloadTemplate} className="flex items-center gap-1 text-xs text-blue-700 hover:underline">
          <Download className="h-3 w-3" /> Download format reference
        </button>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
          isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
        }`}
      >
        <input ref={inputRef} type="file" accept=".xlsx" className="hidden" onChange={handleFileChange} />
        <Upload className="h-8 w-8 mx-auto text-slate-400 mb-2" />
        {file ? (
          <div>
            <p className="text-sm font-medium text-slate-800 flex items-center justify-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-green-600" /> {file.name}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">{(file.size / 1024).toFixed(1)} KB</p>
          </div>
        ) : (
          <div>
            <p className="text-sm text-slate-600">Drag & drop your .xlsx here, or click to select</p>
            <p className="text-xs text-slate-400 mt-1">Max 20 MB</p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          <XCircle className="h-4 w-4 mt-0.5 shrink-0" /> {error}
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={!file || isPending}
        className="px-6 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {isPending ? 'Processing…' : 'Upload & Process'}
      </button>

      {/* Result */}
      {result && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <p className="font-semibold text-slate-800 flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" /> Provisioning complete
          </p>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-green-50 rounded-lg p-4">
              <p className="font-medium text-green-800 mb-1">Created / Reactivated</p>
              <p className="text-2xl font-bold text-green-700">{result.createSucceeded}</p>
              <p className="text-xs text-green-600 mt-1">
                {result.createSkipped} already existed · {result.createAttempted} attempted
                {result.createLimitHit && ' · ⚠ limit hit'}
              </p>
            </div>
            <div className="bg-orange-50 rounded-lg p-4">
              <p className="font-medium text-orange-800 mb-1">Deactivated</p>
              <p className="text-2xl font-bold text-orange-700">{result.deleteSucceeded}</p>
              <p className="text-xs text-orange-600 mt-1">
                {result.deleteSkipped} not found · {result.deleteAttempted} attempted
                {result.deleteLimitHit && ' · ⚠ limit hit'}
              </p>
            </div>
          </div>

          {result.errors.length > 0 && (
            <div className="bg-red-50 rounded-lg p-3">
              <p className="text-sm font-medium text-red-700 flex items-center gap-1 mb-2">
                <AlertTriangle className="h-4 w-4" /> {result.errors.length} error(s)
              </p>
              <ul className="text-xs text-red-600 space-y-0.5 max-h-32 overflow-y-auto">
                {result.errors.map((e, i) => <li key={i}>• {e}</li>)}
              </ul>
            </div>
          )}

          {result.created.length > 0 && (
            <details className="text-sm">
              <summary className="cursor-pointer text-slate-500 hover:text-slate-800">
                View {result.created.length} created user(s)
              </summary>
              <ul className="mt-2 text-xs text-slate-600 space-y-0.5 max-h-40 overflow-y-auto pl-2">
                {result.created.map(e => <li key={e}>✓ {e}</li>)}
              </ul>
            </details>
          )}

          {result.deactivated.length > 0 && (
            <details className="text-sm">
              <summary className="cursor-pointer text-slate-500 hover:text-slate-800">
                View {result.deactivated.length} deactivated user(s)
              </summary>
              <ul className="mt-2 text-xs text-slate-600 space-y-0.5 max-h-40 overflow-y-auto pl-2">
                {result.deactivated.map(e => <li key={e}>✗ {e}</li>)}
              </ul>
            </details>
          )}
        </div>
      )}
    </div>
  )
}
