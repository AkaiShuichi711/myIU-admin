import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api/client'
import { ApiResponse, Page, CourseDTO, SaveCourseRequest, UserDTO } from '../types'

const COLORS = ['#0B2275', '#1d4ed8', '#7c3aed', '#059669', '#dc2626', '#d97706', '#0891b2']

function CourseModal({ course, onClose }: { course?: CourseDTO; onClose: () => void }) {
  const qc = useQueryClient()
  const [name, setName] = useState(course?.name ?? '')
  const [code, setCode] = useState(course?.code ?? '')
  const [semester, setSemester] = useState(course?.semester ?? '')
  const [description, setDescription] = useState(course?.description ?? '')
  const [coverColor, setCoverColor] = useState(course?.coverColor ?? '#0B2275')
  const [creatorId, setCreatorId] = useState(course?.creatorId ?? '')

  const { data: lecturers } = useQuery({
    queryKey: ['lecturers'],
    queryFn: () => api.get<ApiResponse<UserDTO[]>>('/users/lecturers').then(r => r.data.data),
  })

  const mutation = useMutation({
    mutationFn: (req: SaveCourseRequest) =>
      course
        ? api.put(`/courses/${course.id}`, req)
        : api.post('/courses', req),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['courses'] }); onClose() },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!creatorId) return
    mutation.mutate({ name, code, semester, description, coverColor, creatorId })
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">{course ? 'Edit Course' : 'New Course'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Course Name *</label>
                <input className="input" value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Code *</label>
                <input className="input" value={code} onChange={e => setCode(e.target.value)} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Semester</label>
                <input className="input" value={semester} onChange={e => setSemester(e.target.value)} placeholder="e.g. HK1 2024-2025" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Lecturer *</label>
                <select className="input" value={creatorId} onChange={e => setCreatorId(e.target.value)} required>
                  <option value="">Select lecturer…</option>
                  {lecturers?.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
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
                {COLORS.map(c => (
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
          <div className="px-6 py-4 border-t border-slate-100 flex gap-3 justify-end">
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
  const [editing, setEditing] = useState<CourseDTO | 'new' | null>(null)
  const qc = useQueryClient()

  const { data, isPending } = useQuery({
    queryKey: ['courses', search, activeFilter, page],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), size: '20' })
      if (search) params.set('search', search)
      if (activeFilter !== '') params.set('active', activeFilter)
      return api.get<ApiResponse<Page<CourseDTO>>>(`/courses?${params}`).then(r => r.data.data)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/courses/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['courses'] }),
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
          <h1 className="text-2xl font-bold text-slate-900">Courses</h1>
          <p className="text-slate-500 text-sm">{data?.totalElements ?? 0} total</p>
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
                    <div className="w-8 h-8 rounded-lg flex-shrink-0" style={{ backgroundColor: c.coverColor }} />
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
                  <div className="flex items-center gap-3 justify-end">
                    <button className="text-xs text-blue-600 hover:text-blue-800 font-medium" onClick={() => setEditing(c)}>Edit</button>
                    <button className="text-xs text-slate-500 hover:text-slate-700 font-medium" onClick={() => toggleMutation.mutate(c.id)}>
                      {c.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      className="text-xs text-red-500 hover:text-red-700 font-medium"
                      onClick={() => { if (confirm(`Delete "${c.name}"?`)) deleteMutation.mutate(c.id) }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button className="btn-secondary px-3 py-1.5 text-xs" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Prev</button>
          <span className="text-sm text-slate-500">Page {page + 1} / {totalPages}</span>
          <button className="btn-secondary px-3 py-1.5 text-xs" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next</button>
        </div>
      )}

      {editing !== null && (
        <CourseModal
          course={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
