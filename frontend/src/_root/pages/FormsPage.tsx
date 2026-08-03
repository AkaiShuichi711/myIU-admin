import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ExternalLink, CheckCircle, XCircle, Pencil, Lock, LockOpen, Trash2, Upload, X, FileText } from 'lucide-react'
import api from '../../lib/api/client'
import { ApiResponse, Page, FormTemplateDTO, SaveFormTemplateRequest, FormSubmissionDTO } from '../../types'
import Pagination from '../../components/shared/Pagination'
import { FORM_CATEGORIES, FORM_FILE_TYPES, FORM_CATEGORY_COLOR, FORM_STATUS_STYLE } from '../../constants/ui'

// ─── Template Modal ──────────────────────────────────────────────────────────

function TemplateModal({ template, onClose }: { template?: FormTemplateDTO; onClose: () => void }) {
  const qc = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)

  const [title, setTitle] = useState(template?.title ?? '')
  const [description, setDescription] = useState(template?.description ?? '')
  const [fileUrl, setFileUrl] = useState(template?.fileUrl ?? '')
  const [fileName, setFileName] = useState(template?.fileName ?? '')
  const [fileType, setFileType] = useState(template?.fileType ?? 'pdf')
  const [category, setCategory] = useState(template?.category ?? 'academic')
  const [sortOrder, setSortOrder] = useState(String(template?.sortOrder ?? 0))
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadMode, setUploadMode] = useState<'file' | 'url'>(template?.fileUrl ? 'url' : 'file')

  const mutation = useMutation({
    mutationFn: (req: SaveFormTemplateRequest) =>
      template
        ? api.put(`/forms/templates/${template.id}`, req)
        : api.post('/forms/templates', req),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['form-templates'] }); onClose() },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Failed to save template')
    },
  })

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await api.post<ApiResponse<{ url: string; fileName: string }>>('/files/upload', form)
      const { url, fileName: name } = res.data.data
      setFileUrl(url)
      setFileName(name)
      // auto-detect file type from extension
      const ext = name.split('.').pop()?.toLowerCase()
      if (ext && ['pdf', 'doc', 'docx', 'xlsx', 'xls', 'ppt', 'pptx'].includes(ext)) {
        setFileType(ext)
      }
    } catch {
      setError('Upload failed. Please try again or use a URL instead.')
    } finally {
      setUploading(false)
    }
  }

  function clearFile() {
    setFileUrl('')
    setFileName('')
    if (fileRef.current) fileRef.current.value = ''
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    mutation.mutate({ title, description, fileUrl, fileName, fileType, category, sortOrder: Number(sortOrder) })
  }

  const isUploaded = fileUrl.includes('/api/files/')

  return (
    <div className="modal-backdrop">
      <div className="modal-box w-full max-w-lg">
        <div className="modal-header">
          <h2 className="font-semibold text-slate-900">{template ? 'Edit Template' : 'New Template'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          {error && (
            <div className="mx-6 mt-4 alert-error">{error}</div>
          )}
          <div className="modal-body">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
              <input className="input" value={title} onChange={e => setTitle(e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea className="input" rows={2} value={description} onChange={e => setDescription(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
                  {FORM_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">File Type</label>
                <select className="input" value={fileType} onChange={e => setFileType(e.target.value)}>
                  {FORM_FILE_TYPES.map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                </select>
              </div>
            </div>

            {/* ── File section ── */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-slate-700">File</label>
                <div className="flex rounded-lg overflow-hidden border border-slate-200 text-xs">
                  {(['file', 'url'] as const).map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setUploadMode(m)}
                      className={`px-3 py-1 font-medium transition-colors ${uploadMode === m ? 'bg-[#0068FF] text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
                    >
                      {m === 'file' ? 'Upload File' : 'Paste URL'}
                    </button>
                  ))}
                </div>
              </div>

              {uploadMode === 'file' ? (
                <>
                  <input ref={fileRef} type="file" className="hidden" onChange={handleFileChange}
                    accept=".pdf,.doc,.docx,.xlsx,.xls,.ppt,.pptx,.zip,.txt"
                  />
                  {fileUrl && isUploaded ? (
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg border border-green-200 bg-green-50">
                      <FileText size={16} className="text-green-600 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-green-800 truncate">{fileName || 'Uploaded file'}</p>
                        <p className="text-xs text-green-600 truncate">{fileUrl}</p>
                      </div>
                      <button type="button" onClick={clearFile} className="text-green-400 hover:text-red-500 shrink-0">
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileRef.current?.click()}
                      className="w-full border-2 border-dashed border-slate-200 rounded-lg py-6 flex flex-col items-center gap-2 text-slate-400 hover:border-[#0068FF] hover:text-[#0068FF] transition-colors disabled:opacity-50"
                    >
                      {uploading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-[#0068FF] border-t-transparent rounded-full animate-spin" />
                          <span className="text-sm">Uploading…</span>
                        </>
                      ) : (
                        <>
                          <Upload size={22} />
                          <span className="text-sm font-medium">Click to upload file</span>
                          <span className="text-xs">PDF, DOC, DOCX, XLSX, PPT, ZIP — max 10 MB</span>
                        </>
                      )}
                    </button>
                  )}
                </>
              ) : (
                <input
                  className="input"
                  type="url"
                  value={fileUrl}
                  onChange={e => setFileUrl(e.target.value)}
                  placeholder="https://drive.google.com/…"
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">File Name</label>
                <input className="input" value={fileName} onChange={e => setFileName(e.target.value)} placeholder="form_name.pdf" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Sort Order</label>
                <input className="input" type="number" min={0} value={sortOrder} onChange={e => setSortOrder(e.target.value)} />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={mutation.isPending || uploading}>
              {mutation.isPending ? 'Saving…' : (template ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Templates Tab ────────────────────────────────────────────────────────────

function TemplatesTab() {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(20)
  const [editing, setEditing] = useState<FormTemplateDTO | 'new' | null>(null)
  const qc = useQueryClient()

  const { data, isPending } = useQuery({
    queryKey: ['form-templates', search, activeFilter, page, pageSize],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), size: String(pageSize) })
      if (search) params.set('search', search)
      if (activeFilter !== '') params.set('active', activeFilter)
      return api.get<ApiResponse<Page<FormTemplateDTO>>>(`/forms/templates?${params}`).then(r => r.data.data)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/forms/templates/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['form-templates'] }),
  })

  const toggleMutation = useMutation({
    mutationFn: (id: string) => api.put(`/forms/templates/${id}/toggle-active`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['form-templates'] }),
  })


  const templates = data?.content ?? []
  const totalPages = data?.totalPages ?? 1

  return (
    <>
      <div className="flex flex-wrap gap-3 mb-5">
        <input
          className="input w-64"
          placeholder="Search title or category…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0) }}
        />
        <select className="input w-36" value={activeFilter} onChange={e => { setActiveFilter(e.target.value); setPage(0) }}>
          <option value="">All status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <button className="btn-primary ml-auto" onClick={() => setEditing('new')}>+ New Template</button>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Template</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Category</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">File</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isPending ? (
              <tr><td colSpan={5} className="text-center py-12 text-slate-400">Loading…</td></tr>
            ) : templates.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12 text-slate-400">No templates found</td></tr>
            ) : templates.map(t => (
              <tr key={t.id} className="hover:bg-slate-50/50">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{t.title}</p>
                  {t.description && <p className="text-slate-400 text-xs mt-0.5 line-clamp-1">{t.description}</p>}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium ${FORM_CATEGORY_COLOR[t.category] ?? 'bg-slate-100 text-slate-600'}`}>
                    {t.category}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {t.fileUrl ? (
                    <a
                      href={t.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[#0068FF] hover:underline text-xs font-medium"
                    >
                      <ExternalLink size={11} />
                      {t.fileName || t.fileType.toUpperCase()}
                    </a>
                  ) : (
                    <span className="text-slate-400 text-xs">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={t.isActive ? 'badge-active' : 'badge-inactive'}>
                    {t.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <button title="Edit" className="p-1.5 text-slate-900" onClick={() => setEditing(t)}>
                      <Pencil size={14} />
                    </button>
                    <button title={t.isActive ? 'Deactivate' : 'Activate'} className="p-1.5 text-slate-900" onClick={() => toggleMutation.mutate(t.id)}>
                      {t.isActive ? <Lock size={14} /> : <LockOpen size={14} />}
                    </button>
                    <button title="Delete" className="p-1.5 text-slate-900" onClick={() => { if (confirm(`Delete "${t.title}"?`)) deleteMutation.mutate(t.id) }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={totalPages} totalElements={data?.totalElements} pageSize={pageSize} onPageSizeChange={setPageSize} onChange={setPage} />

      {editing !== null && (
        <TemplateModal
          template={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}

// ─── Submissions Tab ──────────────────────────────────────────────────────────

function SubmissionsTab() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(20)
  const qc = useQueryClient()

  const { data, isPending } = useQuery({
    queryKey: ['form-submissions', search, statusFilter, page, pageSize],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), size: String(pageSize) })
      if (search) params.set('search', search)
      if (statusFilter) params.set('status', statusFilter)
      return api.get<ApiResponse<Page<FormSubmissionDTO>>>(`/forms/submissions?${params}`).then(r => r.data.data)
    },
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status, rejectionReason }: { id: string; status: string; rejectionReason?: string }) =>
      api.put(`/forms/submissions/${id}/status`, { status, rejectionReason }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['form-submissions'] }),
  })

  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const submissions = data?.content ?? []
  const totalPages = data?.totalPages ?? 1

  return (
    <>
      <div className="flex flex-wrap gap-3 mb-5">
        <input
          className="input w-64"
          placeholder="Search name, email or form…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0) }}
        />
        <select className="input w-36" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(0) }}>
          <option value="">All status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Form</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Submitter</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Approver</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Submitted</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isPending ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-400">Loading…</td></tr>
            ) : submissions.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-400">No submissions found</td></tr>
            ) : submissions.map(s => (
              <tr key={s.id} className="hover:bg-slate-50/50">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900 max-w-[200px] truncate">{s.formTitle}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-slate-700 text-xs font-medium">{s.submitterName}</p>
                  <p className="text-slate-400 text-xs">{s.submitterEmail}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-slate-700 text-xs font-medium">{s.approverName}</p>
                  <p className="text-slate-400 text-xs">{s.approverEmail}</p>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium ${FORM_STATUS_STYLE[s.status] ?? 'bg-slate-100 text-slate-600'}`}>
                      {s.status}
                    </span>
                    {s.rejectionReason && (
                      <p className="text-red-500 text-xs mt-0.5 max-w-[160px] truncate" title={s.rejectionReason}>
                        {s.rejectionReason}
                      </p>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                  {new Date(s.createdAt).toLocaleDateString('vi-VN')}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {s.uploadedFileUrl && (
                      <a href={s.uploadedFileUrl} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[#0068FF] hover:underline text-xs font-medium">
                        <ExternalLink size={11} /> File
                      </a>
                    )}
                    {s.status === 'pending' && (
                      <>
                        <button
                          className="flex items-center gap-1 text-green-600 text-xs font-medium"
                          onClick={() => statusMutation.mutate({ id: s.id, status: 'approved' })}
                          disabled={statusMutation.isPending}
                        >
                          <CheckCircle size={13} /> Approve
                        </button>
                        <button
                          className="flex items-center gap-1 text-red-500 text-xs font-medium"
                          onClick={() => { setRejectingId(s.id); setRejectReason('') }}
                        >
                          <XCircle size={13} /> Reject
                        </button>
                      </>
                    )}
                  </div>
                  {rejectingId === s.id && (
                    <div className="mt-2 flex gap-2">
                      <input
                        className="input text-xs py-1"
                        placeholder="Reason…"
                        value={rejectReason}
                        onChange={e => setRejectReason(e.target.value)}
                      />
                      <button
                        className="btn-danger text-xs px-2 py-1"
                        onClick={() => {
                          statusMutation.mutate({ id: s.id, status: 'rejected', rejectionReason: rejectReason })
                          setRejectingId(null)
                        }}
                      >
                        Confirm
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={totalPages} totalElements={data?.totalElements} pageSize={pageSize} onPageSizeChange={setPageSize} onChange={setPage} />
    </>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function FormsPage() {
  const [tab, setTab] = useState<'templates' | 'submissions'>('templates')

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-[22px] font-extrabold text-[#111111] tracking-tight leading-none">Forms</h1>
        <p className="text-[13px] text-slate-500 mt-1.5 font-medium">Manage form templates and review student submissions</p>
      </div>

      {/* Tabs */}
      <div className="tab-strip">
        <button
          onClick={() => setTab('templates')}
          className={`tab-item ${tab === 'templates' ? 'tab-item-active' : ''}`}
        >
          Templates
        </button>
        <button
          onClick={() => setTab('submissions')}
          className={`tab-item ${tab === 'submissions' ? 'tab-item-active' : ''}`}
        >
          Submissions
        </button>
      </div>

      {tab === 'templates' ? <TemplatesTab /> : <SubmissionsTab />}
    </div>
  )
}
