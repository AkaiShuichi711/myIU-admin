import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api/client'
import { ApiResponse, Page, UserDTO, UpdateUserRequest } from '../types'

const ROLES = ['student', 'lecturer', 'admin']

function roleBadge(role: string) {
  const cls: Record<string, string> = {
    student: 'badge-student',
    lecturer: 'badge-lecturer',
    admin: 'badge-admin',
  }
  return <span className={cls[role] ?? 'badge-inactive'}>{role}</span>
}

function EditModal({ user, onClose }: { user: UserDTO; onClose: () => void }) {
  const [name, setName] = useState(user.name)
  const [roles, setRoles] = useState<string[]>(user.roles)
  const [isActive, setIsActive] = useState(user.isActive)
  const qc = useQueryClient()

  const mutation = useMutation({
    mutationFn: (req: UpdateUserRequest) =>
      api.put<ApiResponse<UserDTO>>(`/users/${user.id}`, req).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); onClose() },
  })

  function toggleRole(role: string) {
    setRoles(prev => prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role])
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Edit User</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Roles</label>
            <div className="flex gap-2 flex-wrap">
              {ROLES.map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => toggleRole(r)}
                  className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                    roles.includes(r)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-700">Active</label>
            <button
              type="button"
              onClick={() => setIsActive(v => !v)}
              className={`w-11 h-6 rounded-full transition-colors relative ${isActive ? 'bg-blue-600' : 'bg-slate-200'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isActive ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex gap-3 justify-end">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn-primary"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate({ name, roles, isActive })}
          >
            {mutation.isPending ? 'Saving…' : 'Save'}
          </button>
        </div>
        {mutation.isError && (
          <p className="px-6 pb-4 text-red-600 text-sm">{String(mutation.error)}</p>
        )}
      </div>
    </div>
  )
}

export default function UsersPage() {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [activeFilter, setActiveFilter] = useState<string>('')
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState<UserDTO | null>(null)
  const qc = useQueryClient()

  const { data, isPending } = useQuery({
    queryKey: ['users', search, roleFilter, activeFilter, page],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), size: '20' })
      if (search) params.set('search', search)
      if (roleFilter) params.set('role', roleFilter)
      if (activeFilter !== '') params.set('active', activeFilter)
      return api.get<ApiResponse<Page<UserDTO>>>(`/users?${params}`).then(r => r.data.data)
    },
  })

  const toggleMutation = useMutation({
    mutationFn: (id: string) => api.put(`/users/${id}/toggle-active`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  })

  const users = data?.content ?? []
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Users</h1>
          <p className="text-slate-500 text-sm">{data?.totalElements ?? 0} total</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          className="input w-64"
          placeholder="Search name, email, username…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0) }}
        />
        <select className="input w-36" value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(0) }}>
          <option value="">All roles</option>
          {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <select className="input w-36" value={activeFilter} onChange={e => { setActiveFilter(e.target.value); setPage(0) }}>
          <option value="">All status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-600">User</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Roles</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Auth</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Provisioned by</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isPending ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-400">Loading…</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-400">No users found</td></tr>
            ) : users.map(u => (
              <tr key={u.id} className="hover:bg-slate-50/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {u.name[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{u.name}</p>
                      <p className="text-slate-400 text-xs">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 flex-wrap">
                    {u.roles.map(r => <span key={r}>{roleBadge(r)}</span>)}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-500 text-xs">{u.authProvider}</td>
                <td className="px-4 py-3">
                  <span className={u.isActive ? 'badge-active' : 'badge-inactive'}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs">{u.provisionedBy ?? '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                      onClick={() => setEditing(u)}
                    >
                      Edit
                    </button>
                    <button
                      className={`text-xs font-medium ${u.isActive ? 'text-red-500 hover:text-red-700' : 'text-green-600 hover:text-green-800'}`}
                      onClick={() => toggleMutation.mutate(u.id)}
                      disabled={toggleMutation.isPending}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button className="btn-secondary px-3 py-1.5 text-xs" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Prev</button>
          <span className="text-sm text-slate-500">Page {page + 1} / {totalPages}</span>
          <button className="btn-secondary px-3 py-1.5 text-xs" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next</button>
        </div>
      )}

      {editing && <EditModal user={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
