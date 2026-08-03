import { useState } from 'react'
import { ChevronRight, Plus, Trash2, UserPlus, X } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  useGetEnrollGroups, useGetEnrollMembers, useGetAllCourses, useGetAllActiveUsers,
  useSaveGroup, useDeleteGroup, useAddMember, useRemoveMember,
} from '../../lib/react-query/queriesAndMutations'
import type { CourseGroupDTO, SaveGroupRequest, AddMemberRequest } from '../../types'
import Pagination from '../../components/shared/Pagination'

function GroupModal({
  group,
  courses,
  lecturers,
  onClose,
}: {
  group: CourseGroupDTO | null
  courses: { id: string; name: string }[]
  lecturers: { id: string; name: string }[]
  onClose: () => void
}) {
  const saveGroup = useSaveGroup()
  const [form, setForm] = useState<SaveGroupRequest>({
    courseId:     group?.courseId     ?? '',
    lecturerId:   group?.lecturerId   ?? '',
    lecturerName: group?.lecturerName ?? '',
    name:         group?.name         ?? '',
    description:  group?.description  ?? '',
  })

  function handleSubmit() {
    saveGroup.mutate(
      { id: group?.id, req: form },
      { onSuccess: onClose }
    )
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-box w-full max-w-md">
        <div className="modal-header">
          <h2 className="font-semibold text-slate-900">{group ? 'Edit Group' : 'Create Group'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <div className="modal-body">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Group Name *</label>
            <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Group A01" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Course *</label>
            <select className="input" value={form.courseId} onChange={e => setForm(f => ({ ...f, courseId: e.target.value }))}>
              <option value="">Select course…</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Lecturer *</label>
            <select
              className="input"
              value={form.lecturerId}
              onChange={e => {
                const u = lecturers.find(u => u.id === e.target.value)
                setForm(f => ({ ...f, lecturerId: e.target.value, lecturerName: u?.name ?? '' }))
              }}
            >
              <option value="">Select lecturer…</option>
              {lecturers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <input className="input" value={form.description ?? ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional" />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn-primary"
            disabled={saveGroup.isPending || !form.name || !form.courseId || !form.lecturerId}
            onClick={handleSubmit}
          >
            {saveGroup.isPending ? 'Saving…' : group ? 'Update' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  )
}

function AddMemberModal({
  groupId,
  courseId,
  students,
  onClose,
}: {
  groupId: string
  courseId: string
  students: { id: string; name: string }[]
  onClose: () => void
}) {
  const addMember = useAddMember()
  const [studentId, setStudentId] = useState('')

  function handleSubmit() {
    const student = students.find(s => s.id === studentId)
    if (!student) return
    const req: AddMemberRequest = { groupId, courseId, studentId, studentName: student.name }
    addMember.mutate(req, { onSuccess: onClose })
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-box w-full max-w-sm">
        <div className="modal-header">
          <h2 className="font-semibold text-slate-900">Add Student</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <div className="modal-body">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Student *</label>
            <select className="input" value={studentId} onChange={e => setStudentId(e.target.value)}>
              <option value="">Select student…</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={!studentId || addMember.isPending} onClick={handleSubmit}>
            {addMember.isPending ? 'Adding…' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function EnrollmentsPage() {
  const [courseId,   setCourseId]   = useState('')
  const [groupId,    setGroupId]    = useState('')
  const [groupCourseId, setGroupCourseId] = useState('')
  const [search,     setSearch]     = useState('')
  const [tab,        setTab]        = useState<'groups' | 'members'>('groups')
  const [page,       setPage]       = useState(0)
  const [pageSize,   setPageSize]   = useState(20)
  const [editGroup,  setEditGroup]  = useState<CourseGroupDTO | 'new' | null>(null)
  const [addMemberGroup, setAddMemberGroup] = useState<{ groupId: string; courseId: string } | null>(null)
  const [deleteGroupTarget, setDeleteGroupTarget] = useState<CourseGroupDTO | null>(null)
  const [removeMemberTarget, setRemoveMemberTarget] = useState<string | null>(null)

  const { data: courses  } = useGetAllCourses()
  const { data: allUsers } = useGetAllActiveUsers()
  const students  = (allUsers ?? []).filter(u => u.roles?.includes('student'))
  const lecturers = (allUsers ?? []).filter(u => u.roles?.includes('lecturer'))

  const { data: groupsData,  isPending: groupsPending  } = useGetEnrollGroups({ courseId, search, page, size: pageSize })
  const { data: membersData, isPending: membersPending } = useGetEnrollMembers({ courseId, groupId, search, page, size: pageSize })

  const deleteGroup  = useDeleteGroup()
  const removeMember = useRemoveMember()

  const groups  = groupsData?.content  ?? []
  const members = membersData?.content ?? []
  const totalPages    = (tab === 'groups' ? groupsData?.totalPages    : membersData?.totalPages)    ?? 1
  const totalElements = (tab === 'groups' ? groupsData?.totalElements : membersData?.totalElements) ?? 0

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111] tracking-tight leading-none">Enrollments</h1>
          <p className="text-[13px] text-slate-500 mt-1.5 font-medium">Course groups and student enrollments</p>
        </div>
        {tab === 'groups' && (
          <button className="btn-primary flex items-center gap-2" onClick={() => setEditGroup('new')}>
            <Plus size={14} /> Create Group
          </button>
        )}
        {tab === 'members' && groupId && (
          <button
            className="btn-primary flex items-center gap-2"
            onClick={() => setAddMemberGroup({ groupId, courseId: groupCourseId || courseId })}
          >
            <UserPlus size={14} /> Add Student
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="tab-strip">
        {(['groups', 'members'] as const).map(t => (
          <button
            key={t}
            onClick={() => { setTab(t); setPage(0) }}
            className={`tab-item ${tab === t ? 'tab-item-active' : ''}`}
          >
            {t === 'groups' ? 'Course Groups' : 'Students'}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input
          className="input w-56"
          placeholder={tab === 'groups' ? 'Search group or lecturer…' : 'Search student…'}
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0) }}
        />
        <select
          className="input w-52"
          value={courseId}
          onChange={e => { setCourseId(e.target.value); setGroupId(''); setPage(0) }}
        >
          <option value="">All courses</option>
          {courses?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {tab === 'members' && (
          <select className="input w-48" value={groupId} onChange={e => { setGroupId(e.target.value); setPage(0) }}>
            <option value="">All groups</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        )}
        <span className="ml-auto text-sm text-slate-500 self-center">{totalElements} total</span>
      </div>

      {/* Groups table */}
      {tab === 'groups' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Group</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Course</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Lecturer</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Students</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Created</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {groupsPending ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-400">Loading…</td></tr>
              ) : groups.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-400">No groups found</td></tr>
              ) : groups.map(g => (
                <tr key={g.id} className="hover:bg-slate-50/50 group">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{g.name}</p>
                    {g.description && <p className="text-slate-400 text-xs mt-0.5 line-clamp-1">{g.description}</p>}
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{g.courseName}</td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{g.lecturerName}</td>
                  <td className="px-4 py-3 text-slate-600">{g.memberCount}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">
                    {new Date(g.createdAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        className="flex items-center gap-1 text-xs text-[#0068FF] hover:underline font-medium"
                        onClick={() => {
                          setGroupId(g.id)
                          setCourseId(g.courseId)
                          setGroupCourseId(g.courseId)
                          setTab('members')
                          setPage(0)
                        }}
                      >
                        View students <ChevronRight size={11} />
                      </button>
                      <button
                        className="p-1 rounded text-slate-300 hover:text-red-400 hover:bg-red-50 transition-colors"
                        title="Delete group"
                        onClick={() => setDeleteGroupTarget(g)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Members table */}
      {tab === 'members' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Student</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Group</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Course</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Enrolled</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {membersPending ? (
                <tr><td colSpan={5} className="text-center py-12 text-slate-400">Loading…</td></tr>
              ) : members.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12 text-slate-400">No students found</td></tr>
              ) : members.map(m => (
                <tr key={m.id} className="hover:bg-slate-50/50 group">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                        style={{ background: 'linear-gradient(135deg,#0068FF,#2F398E)' }}
                      >
                        {m.studentName?.[0]?.toUpperCase() ?? '?'}
                      </div>
                      <span className="font-medium text-slate-800">{m.studentName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{m.groupName}</td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{m.courseName}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">
                    {new Date(m.createdAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="px-3 py-3">
                    <button
                      className="p-1 rounded text-slate-300 hover:text-red-400 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                      title="Remove from group"
                      onClick={() => setRemoveMemberTarget(m.id)}
                    >
                      <X size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        totalElements={tab === 'groups' ? groupsData?.totalElements : membersData?.totalElements}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        onChange={setPage}
      />

      {editGroup !== null && (
        <GroupModal
          group={editGroup === 'new' ? null : editGroup}
          courses={courses ?? []}
          lecturers={lecturers.length ? lecturers : (allUsers ?? [])}
          onClose={() => setEditGroup(null)}
        />
      )}

      {addMemberGroup && (
        <AddMemberModal
          groupId={addMemberGroup.groupId}
          courseId={addMemberGroup.courseId}
          students={students.length ? students : (allUsers ?? [])}
          onClose={() => setAddMemberGroup(null)}
        />
      )}

      {deleteGroupTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-sm w-full mx-4 space-y-4">
            <p className="font-semibold text-slate-800">Are you sure?</p>
            <p className="text-sm text-slate-500">Delete group "<strong>{deleteGroupTarget.name}</strong>"? This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteGroupTarget(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-50">Cancel</button>
              <button
                onClick={() => {
                  deleteGroup.mutate(deleteGroupTarget.id, {
                    onSuccess: () => toast.success('Group deleted'),
                    onError: () => toast.error('Failed to delete group'),
                  })
                  setDeleteGroupTarget(null)
                }}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {removeMemberTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-sm w-full mx-4 space-y-4">
            <p className="font-semibold text-slate-800">Remove student?</p>
            <p className="text-sm text-slate-500">This will remove the student from the group.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setRemoveMemberTarget(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-50">Cancel</button>
              <button
                onClick={() => {
                  removeMember.mutate(removeMemberTarget, {
                    onSuccess: () => toast.success('Student removed'),
                    onError: () => toast.error('Failed to remove student'),
                  })
                  setRemoveMemberTarget(null)
                }}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
