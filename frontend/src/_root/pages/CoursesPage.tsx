import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil, Lock, LockOpen, Trash2 } from 'lucide-react'
import { z } from 'zod'
import toast from 'react-hot-toast'
import api from '../../lib/api/client'
import { ApiResponse, Page, CourseDTO, SaveCourseRequest, UserDTO } from '../../types'
import Pagination from '../../components/shared/Pagination'
import { COURSE_COVER_COLORS } from '../../constants/ui'

const courseSchema = z.object({
  name: z.string().min(1, 'Course name is required'),
  code: z.string().min(1, 'Code is required'),
  description: z.string().optional(),
})

function CourseModal({ course, onClose }: { course?: CourseDTO; onClose: () => void }) {
  const qc = useQueryClient()
  const [name, setName] = useState(course?.name ?? '')
  const [code, setCode] = useState(course?.code ?? '')
  const [semester, setSemester] = useState(course?.semester ?? '')
  const [description, setDescription] = useState(course?.description ?? '')
  const [coverColor, setCoverColor] = useState(course?.coverColor ?? '#0B2275')
  const [creatorId, setCreatorId] = useState(course?.creatorId ?? '')

  const { data: lecturers } = useQuery({
    queryKey: ['all-active-users'],
    queryFn: () =>
      api.get<ApiResponse<Page<UserDTO>>>('/users?active=true&size=200').then(r => r.data.data.content),
  })

  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const mutation = useMutation({
    mutationFn: (req: SaveCourseRequest) =>
      course
        ? api.put(`/courses/${course.id}`, req)
        : api.post('/courses', req),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['courses'] }); onClose() },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Failed to save course')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!creatorId) return
    const result = courseSchema.safeParse({ name, code, description })
    if (!result.success) {
      const flat = result.error.flatten().fieldErrors
      setFieldErrors({
        name: flat.name?.[0] ?? '',
        code: flat.code?.[0] ?? '',
      })
      return
    }
    setFieldErrors({})
    mutation.mutate({ name, code, semester, description, coverColor, creatorId })
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-box w-full max-w-lg">
        <div className="modal-header">
          <h2 className="font-semibold text-slate-900">{course ? 'Edit Course' : 'New Course'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          {error && (
            <div className="mx-6 mt-4 alert-error">{error}</div>
          )}
          <div className="modal-body">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Course Name *</label>
                <input className="input" value={name} onChange={e => setName(e.target.value)} required />
                {fieldErrors.name && <p className="text-red-500 text-xs mt-1">{fieldErrors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Code *</label>
                <input className="input" value={code} onChange={e => setCode(e.target.value)} required />
                {fieldErrors.code && <p className="text-red-500 text-xs mt-1">{fieldErrors.code}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Semester</label>
                <input className="input" value={semester} onChange={e => setSemester(e.target.value)} placeholder="e.g. HK1 2024-2025" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Assigned to *</label>
                <select className="input" value={creatorId} onChange={e => setCreatorId(e.target.value)} required>
                  <option value="">Select user…</option>
                  {lecturers?.map(l => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.roles.map(r => r.replace(/^ROLE_/i, '')).join(', ') || 'no role'})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea className="input" rows={2} value={description} onChange={e => setDescription(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Cover Color</label>
              <div className="flex gap-2">
                {COURSE_COVER_COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCoverColor(c)}
                    className={`w-7 h-7 rounded-full transition-transform ${coverColor === c ? 'ring-2 ring-offset-2 ring-blue-500 scale-110' : ''}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving…' : (course ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function CoursesPage() {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(20)
  const [editing, setEditing] = useState<CourseDTO | 'new' | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CourseDTO | null>(null)
  const qc = useQueryClient()

  const { data, isPending } = useQuery({
    queryKey: ['courses', search, activeFilter, page, pageSize],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), size: String(pageSize) })
      if (search) params.set('search', search)
      if (activeFilter !== '') params.set('active', activeFilter)
      return api.get<ApiResponse<Page<CourseDTO>>>(`/courses?${params}`).then(r => r.data.data)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/courses/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['courses'] })
      toast.success('Course deleted')
    },
    onError: () => toast.error('Failed to delete course'),
  })

  const toggleMutation = useMutation({
    mutationFn: (id: string) => api.put(`/courses/${id}/toggle-active`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['courses'] }),
  })

  const courses = data?.content ?? []
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111] tracking-tight leading-none">Courses</h1>
          <p className="text-[13px] text-slate-500 mt-1.5 font-medium">{data?.totalElements ?? 0} total</p>
        </div>
        <button className="btn-primary" onClick={() => setEditing('new')}>+ New Course</button>
      </div>

      <div className="flex gap-3 mb-6">
        <input
          className="input w-64"
          placeholder="Search name or code…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0) }}
        />
        <select className="input w-36" value={activeFilter} onChange={e => { setActiveFilter(e.target.value); setPage(0) }}>
          <option value="">All status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Course</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Semester</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Lecturer</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Students</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isPending ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-400">Loading…</td></tr>
            ) : courses.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-400">No courses found</td></tr>
            ) : courses.map(c => (
              <tr key={c.id} className="hover:bg-slate-50/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 flex-shrink-0" style={{ backgroundColor: c.coverColor }} />
                    <div>
                      <p className="font-medium text-slate-900">{c.name}</p>
                      <p className="text-slate-400 text-xs">{c.code}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-500 text-xs">{c.semester ?? '—'}</td>
                <td className="px-4 py-3 text-slate-600 text-xs">{c.creatorName}</td>
                <td className="px-4 py-3 text-slate-600">{c.enrolledCount}</td>
                <td className="px-4 py-3">
                  <span className={c.isActive ? 'badge-active' : 'badge-inactive'}>
                    {c.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <button title="Edit" className="p-1.5 text-slate-900" onClick={() => setEditing(c)}>
                      <Pencil size={14} />
                    </button>
                    <button title={c.isActive ? 'Deactivate' : 'Activate'} className="p-1.5 text-slate-900" onClick={() => toggleMutation.mutate(c.id)}>
                      {c.isActive ? <Lock size={14} /> : <LockOpen size={14} />}
                    </button>
                    <button title="Delete" className="p-1.5 text-slate-900" onClick={() => setDeleteTarget(c)}>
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
        <CourseModal
          course={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-sm w-full mx-4 space-y-4">
            <p className="font-semibold text-slate-800">Are you sure?</p>
            <p className="text-sm text-slate-500">Delete "<strong>{deleteTarget.name}</strong>"? This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-50">Cancel</button>
              <button onClick={() => { deleteMutation.mutate(deleteTarget.id); setDeleteTarget(null) }} className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
