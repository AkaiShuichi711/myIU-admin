import { useState } from 'react'
import { Pencil, Trash2, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useGetGrades, useGetAllCourses, useGetAllActiveUsers, useUpsertGrade, useDeleteGrade } from '../../lib/react-query/queriesAndMutations'
import type { CourseGradeDTO, UpsertGradeRequest } from '../../types'
import Pagination from '../../components/shared/Pagination'

const SCORE_FIELDS = ['quiz', 'exercise', 'lab', 'midterm', 'project', 'finalScore'] as const

function score(v: number | null) {
  if (v == null) return <span className="text-slate-300">—</span>
  const color = v >= 8 ? 'text-green-600' : v >= 5 ? 'text-yellow-600' : 'text-red-500'
  return <span className={`font-medium ${color}`}>{Number(v).toFixed(1)}</span>
}

function GradeModal({
  grade,
  courses,
  users,
  onClose,
}: {
  grade: CourseGradeDTO | null
  courses: { id: string; name: string }[]
  users: { id: string; name: string }[]
  onClose: () => void
}) {
  const upsert = useUpsertGrade()
  const [form, setForm] = useState<UpsertGradeRequest>({
    courseId: grade?.courseId ?? '',
    studentId: grade?.studentId ?? '',
    studentName: grade?.studentName ?? '',
    quiz:       grade?.quiz       ?? null,
    exercise:   grade?.exercise   ?? null,
    lab:        grade?.lab        ?? null,
    midterm:    grade?.midterm    ?? null,
    project:    grade?.project    ?? null,
    finalScore: grade?.finalScore ?? null,
  })

  function num(v: string) { return v === '' ? null : Number(v) }

  function handleSubmit() {
    upsert.mutate(
      { id: grade?.id, req: form },
      { onSuccess: onClose }
    )
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-box w-full max-w-lg">
        <div className="modal-header">
          <h2 className="font-semibold text-slate-900">{grade ? 'Edit Grade' : 'Add Grade'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <div className="modal-body">
          {!grade && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Course *</label>
                <select className="input" value={form.courseId} onChange={e => setForm(f => ({ ...f, courseId: e.target.value }))}>
                  <option value="">Select course…</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Student *</label>
                <select
                  className="input"
                  value={form.studentId}
                  onChange={e => {
                    const u = users.find(u => u.id === e.target.value)
                    setForm(f => ({ ...f, studentId: e.target.value, studentName: u?.name ?? '' }))
                  }}
                >
                  <option value="">Select student…</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            </>
          )}
          <div className="grid grid-cols-2 gap-4">
            {SCORE_FIELDS.map(field => (
              <div key={field}>
                <label className="block text-sm font-medium text-slate-700 mb-1 capitalize">
                  {field === 'finalScore' ? 'Final Score' : field.charAt(0).toUpperCase() + field.slice(1)}
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  className="input"
                  placeholder="0–10"
                  value={form[field] ?? ''}
                  onChange={e => setForm(f => ({ ...f, [field]: num(e.target.value) }))}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn-primary"
            disabled={upsert.isPending || (!grade && (!form.courseId || !form.studentId))}
            onClick={handleSubmit}
          >
            {upsert.isPending ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function GradesPage() {
  const [courseId, setCourseId] = useState('')
  const [search,   setSearch]   = useState('')
  const [page,     setPage]     = useState(0)
  const [pageSize, setPageSize] = useState(20)
  const [editGrade, setEditGrade] = useState<CourseGradeDTO | 'new' | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  const { data: courses } = useGetAllCourses()
  const { data: users   } = useGetAllActiveUsers()
  const { data, isPending } = useGetGrades({ courseId, search, page, size: pageSize })
  const deleteGrade = useDeleteGrade()

  const grades = data?.content ?? []

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111] tracking-tight leading-none">Grades</h1>
          <p className="text-[13px] text-slate-500 mt-1.5 font-medium">{data?.totalElements ?? 0} records</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setEditGrade('new')}>
          <Plus size={14} /> Add Grade
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <input
          className="input w-56"
          placeholder="Search student name…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0) }}
        />
        <select className="input w-60" value={courseId} onChange={e => { setCourseId(e.target.value); setPage(0) }}>
          <option value="">All courses</option>
          {courses?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Student</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Course</th>
              <th className="text-center px-3 py-3 font-medium text-slate-600">Quiz</th>
              <th className="text-center px-3 py-3 font-medium text-slate-600">Exercise</th>
              <th className="text-center px-3 py-3 font-medium text-slate-600">Lab</th>
              <th className="text-center px-3 py-3 font-medium text-slate-600">Midterm</th>
              <th className="text-center px-3 py-3 font-medium text-slate-600">Project</th>
              <th className="text-center px-3 py-3 font-medium text-slate-600 bg-slate-100">Final</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Updated</th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isPending ? (
              <tr><td colSpan={10} className="text-center py-12 text-slate-400">Loading…</td></tr>
            ) : grades.length === 0 ? (
              <tr><td colSpan={10} className="text-center py-12 text-slate-400">No grades found</td></tr>
            ) : grades.map(g => (
              <tr key={g.id} className="hover:bg-slate-50/50 group">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                      style={{ background: 'linear-gradient(135deg,#0068FF,#2F398E)' }}
                    >
                      {g.studentName?.[0]?.toUpperCase() ?? '?'}
                    </div>
                    <span className="font-medium text-slate-800">{g.studentName}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-500 text-xs max-w-[160px] truncate">{g.courseName ?? '—'}</td>
                <td className="px-3 py-3 text-center text-xs">{score(g.quiz)}</td>
                <td className="px-3 py-3 text-center text-xs">{score(g.exercise)}</td>
                <td className="px-3 py-3 text-center text-xs">{score(g.lab)}</td>
                <td className="px-3 py-3 text-center text-xs">{score(g.midterm)}</td>
                <td className="px-3 py-3 text-center text-xs">{score(g.project)}</td>
                <td className="px-3 py-3 text-center text-xs bg-slate-50/50 font-semibold">{score(g.finalScore)}</td>
                <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                  {g.updatedAt ? new Date(g.updatedAt).toLocaleDateString('vi-VN') : '—'}
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      className="p-1 rounded text-slate-400 hover:text-[#0068FF] hover:bg-blue-50 transition-colors"
                      title="Edit"
                      onClick={() => setEditGrade(g)}
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      title="Delete"
                      onClick={() => setDeleteTarget(g.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={data?.totalPages ?? 1} totalElements={data?.totalElements} pageSize={pageSize} onPageSizeChange={setPageSize} onChange={setPage} />

      {editGrade !== null && (
        <GradeModal
          grade={editGrade === 'new' ? null : editGrade}
          courses={courses ?? []}
          users={users ?? []}
          onClose={() => setEditGrade(null)}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-sm w-full mx-4 space-y-4">
            <p className="font-semibold text-slate-800">Are you sure?</p>
            <p className="text-sm text-slate-500">This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-50">Cancel</button>
              <button
                onClick={() => {
                  deleteGrade.mutate(deleteTarget, {
                    onSuccess: () => toast.success('Grade deleted'),
                    onError: () => toast.error('Failed to delete grade'),
                  })
                  setDeleteTarget(null)
                }}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
