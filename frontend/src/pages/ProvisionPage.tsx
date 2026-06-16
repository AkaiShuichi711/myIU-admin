import { useState, useRef, DragEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import api from '../api/client'
import { ApiResponse, ProvisionResultDTO } from '../types'

export default function ProvisionPage() {
  const [dragging, setDragging] = useState(false)
  const [result, setResult] = useState<ProvisionResultDTO | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const mutation = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData()
      form.append('file', file)
      return api.post<ApiResponse<ProvisionResultDTO>>('/provision/upload', form).then(r => r.data.data)
    },
    onSuccess: data => setResult(data),
  })

  function handleFile(file: File) {
    setResult(null)
    mutation.mutate(file)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">User Provisioning</h1>
      <p className="text-slate-500 text-sm mb-8">Upload an Excel file to create or deactivate users in bulk.</p>

      {/* Upload zone */}
      <div
        className={`card p-10 flex flex-col items-center gap-4 cursor-pointer border-2 transition-colors ${
          dragging ? 'border-blue-400 bg-blue-50' : 'border-dashed border-slate-200 hover:border-blue-300'
        }`}
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <div className="text-4xl">{mutation.isPending ? '⏳' : '📂'}</div>
        <div className="text-center">
          <p className="font-medium text-slate-700">
            {mutation.isPending ? 'Processing…' : 'Drop Excel file here or click to browse'}
          </p>
          <p className="text-xs text-slate-400 mt-1">Accepts .xlsx files only</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx"
          className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
        />
      </div>

      {/* Result */}
      {result && (
        <div className="card mt-6 p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Result</h2>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">{result.created}</p>
              <p className="text-xs text-slate-500 mt-1">Created</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">{result.reactivated}</p>
              <p className="text-xs text-slate-500 mt-1">Reactivated</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-orange-500">{result.deactivated}</p>
              <p className="text-xs text-slate-500 mt-1">Deactivated</p>
            </div>
          </div>
          {result.errors.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-red-600 mb-2">Errors ({result.errors.length})</p>
              <div className="bg-red-50 border border-red-100 rounded-lg p-3 space-y-1 max-h-40 overflow-y-auto">
                {result.errors.map((e, i) => (
                  <p key={i} className="text-xs text-red-700">{e}</p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {mutation.isError && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          Upload failed. Check the file format and try again.
        </div>
      )}

      {/* Format guide */}
      <div className="card mt-8 p-6">
        <h2 className="font-semibold text-slate-800 mb-3">Excel Format</h2>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Sheet: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">Create</code></p>
            <table className="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-50">
                <tr>
                  {['email', 'name', 'role', 'ms_tenant_id'].map(h => (
                    <th key={h} className="px-3 py-2 text-left font-medium text-slate-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-slate-100">
                  <td className="px-3 py-2 text-slate-500">student@iu.edu.vn</td>
                  <td className="px-3 py-2 text-slate-500">Nguyen Van A</td>
                  <td className="px-3 py-2 text-slate-500">student</td>
                  <td className="px-3 py-2 text-slate-500">(optional)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Sheet: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">Delete</code></p>
            <table className="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">email</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-slate-100">
                  <td className="px-3 py-2 text-slate-500">old.user@iu.edu.vn</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
