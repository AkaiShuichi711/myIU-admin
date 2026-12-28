import { useState, useRef, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  Pencil, Lock, LockOpen, X, Check, Plus, ChevronDown,
  UserPlus, Users, Trash2, AlertCircle,
} from 'lucide-react'
import { z } from 'zod'
import api from '../../lib/api/client'
import { ApiResponse, Page, UserDTO, UpdateUserRequest } from '../../types'
import Pagination from '../../components/shared/Pagination'
import { USER_ROLES, MAX_BULK_USERS } from '../../constants/ui'

const userSchema = z.object({
  name: z.string().min(1, 'Name required'),
  email: z.string().email('Invalid email'),
  role: z.string().min(1),
})

function roleBadge(role: string) {
  const clean = role.replace(/^ROLE_/i, '').toLowerCase()
  const cls: Record<string, string> = { student: 'badge-student', lecturer: 'badge-lecturer' }
  return <span key={role} className={cls[clean] ?? 'badge-inactive'}>{clean}</span>
}

// ── Edit User Modal ────────────────────────────────────────────────────────────
function EditModal({ user, onClose }: { user: UserDTO; onClose: () => void }) {
  const [name, setName] = useState(user.name)
  const [roles, setRoles] = useState<string[]>(
    user.roles.map(r => r.replace(/^ROLE_/i, '').toLowerCase())
  )
  const [isActive, setIsActive] = useState(user.isActive)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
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
    <div className="modal-backdrop">
      <div className="modal-box w-full max-w-[420px]">
        <div className="px-6 py-4 flex items-start justify-between" style={{ borderBottom: '1px solid #E0E4EB' }}>
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900">Edit User</h2>
            <p className="text-[12px] text-slate-400 mt-0.5 truncate max-w-[280px]">{user.email}</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 transition-colors mt-0.5">
            <X size={16} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          <div>
            <label className="block text-[12px] font-medium text-slate-500 mb-1.5 uppercase tracking-wide">Full Name</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} />
            {fieldErrors.name && <p className="text-red-500 text-xs mt-1">{fieldErrors.name}</p>}
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-500 mb-2 uppercase tracking-wide">Role</label>
            <div className="flex" style={{ border: '1px solid #E0E4EB', borderRadius: '6px', overflow: 'hidden' }}>
              {USER_ROLES.map((r, i) => (
                <button
                  key={r} type="button" onClick={() => toggleRole(r)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 text-[13px] font-medium transition-colors"
                  style={{
                    borderLeft: i > 0 ? '1px solid #E0E4EB' : undefined,
                    background: roles.includes(r) ? '#0068FF' : '#fff',
                    color: roles.includes(r) ? '#fff' : '#64748b',
                  }}
                >
                  {roles.includes(r) && <Check size={12} />}{r}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-500 mb-2 uppercase tracking-wide">Account Status</label>
            <div className="flex gap-2">
              <button
                type="button" onClick={() => setIsActive(true)}
                className="flex-1 flex items-center justify-center gap-2 py-2 text-[13px] font-medium transition-colors"
                style={{
                  border: '1px solid', borderRadius: '6px',
                  borderColor: isActive ? '#16a34a' : '#E0E4EB',
                  background: isActive ? 'rgba(22,163,74,0.08)' : '#fff',
                  color: isActive ? '#16a34a' : '#64748b',
                }}
              >
                <LockOpen size={13} /> Active
              </button>
              <button
                type="button" onClick={() => setIsActive(false)}
                className="flex-1 flex items-center justify-center gap-2 py-2 text-[13px] font-medium transition-colors"
                style={{
                  border: '1px solid', borderRadius: '6px',
                  borderColor: !isActive ? '#ef4444' : '#E0E4EB',
                  background: !isActive ? 'rgba(239,68,68,0.08)' : '#fff',
                  color: !isActive ? '#ef4444' : '#64748b',
                }}
              >
                <Lock size={13} /> Inactive
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 flex items-center justify-between" style={{ borderTop: '1px solid #E0E4EB', background: '#F8F9FB' }}>
          {mutation.isError && <p className="text-red-500 text-xs">{String(mutation.error)}</p>}
          <div className="flex gap-2 ml-auto">
            <button className="btn-secondary" onClick={onClose}>Cancel</button>
            <button
              className="btn-primary"
              disabled={mutation.isPending}
              onClick={() => {
                const result = userSchema.safeParse({ name, email: user.email, role: roles[0] ?? '' })
                if (!result.success) {
                  const flat = result.error.flatten().fieldErrors
                  setFieldErrors({ name: flat.name?.[0] ?? '', email: flat.email?.[0] ?? '' })
                  return
                }
                setFieldErrors({})
                mutation.mutate({ name, roles, isActive })
              }}
            >
              {mutation.isPending ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Add Single User Modal ──────────────────────────────────────────────────────
function AddSingleModal({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState('')
  const [name, setName]   = useState('')
  const [role, setRole]   = useState('student')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const qc = useQueryClient()

  const mutation = useMutation({
    mutationFn: () =>
      api.post<ApiResponse<UserDTO>>('/users', { name, email, roles: [role] }).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); onClose() },
  })

  return (
    <div className="modal-backdrop">
      <div className="modal-box w-full max-w-[420px]">
        <div className="px-6 py-4 flex items-start justify-between" style={{ borderBottom: '1px solid #E0E4EB' }}>
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900">Thêm người dùng</h2>
            <p className="text-[12px] text-slate-400 mt-0.5">Tạo tài khoản mới trong hệ thống</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 transition-colors mt-0.5">
            <X size={16} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-slate-500 mb-1.5 uppercase tracking-wide">Email</label>
            <input className="input" type="email" placeholder="email@hcmiu.edu.vn" value={email} onChange={e => setEmail(e.target.value)} />
            {fieldErrors.email && <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>}
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-500 mb-1.5 uppercase tracking-wide">Họ và tên</label>
            <input className="input" placeholder="Nguyễn Văn A" value={name} onChange={e => setName(e.target.value)} />
            {fieldErrors.name && <p className="text-red-500 text-xs mt-1">{fieldErrors.name}</p>}
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-500 mb-2 uppercase tracking-wide">Role</label>
            <div className="flex" style={{ border: '1px solid #E0E4EB', borderRadius: '6px', overflow: 'hidden' }}>
              {USER_ROLES.map((r, i) => (
                <button
                  key={r} type="button" onClick={() => setRole(r)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 text-[13px] font-medium capitalize transition-colors"
                  style={{
                    borderLeft: i > 0 ? '1px solid #E0E4EB' : undefined,
                    background: role === r ? '#0068FF' : '#fff',
                    color: role === r ? '#fff' : '#64748b',
                  }}
                >
                  {role === r && <Check size={12} />}{r}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 flex items-center justify-between" style={{ borderTop: '1px solid #E0E4EB', background: '#F8F9FB' }}>
          {mutation.isError && <p className="text-red-500 text-xs flex-1 mr-3">{String(mutation.error)}</p>}
          <div className="flex gap-2 ml-auto">
            <button className="btn-secondary" onClick={onClose}>Hủy</button>
            <button
              className="btn-primary"
              disabled={mutation.isPending}
              onClick={() => {
                const result = userSchema.safeParse({ name, email, role })
                if (!result.success) {
                  const flat = result.error.flatten().fieldErrors
                  setFieldErrors({ name: flat.name?.[0] ?? '', email: flat.email?.[0] ?? '' })
                  return
                }
                setFieldErrors({})
                mutation.mutate()
              }}
            >
              {mutation.isPending ? 'Đang tạo…' : 'Tạo tài khoản'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Add Bulk Users Modal ───────────────────────────────────────────────────────
interface BulkRow { email: string; name: string; role: string }
interface BulkResult { created: number; errors: string[] }

function AddBulkModal({ onClose }: { onClose: () => void }) {
  const [rows, setRows]         = useState<BulkRow[]>([])
  const [newEmail, setNewEmail] = useState('')
  const [newName, setNewName]   = useState('')
  const [newRole, setNewRole]   = useState('student')
  const [result, setResult]     = useState<BulkResult | null>(null)
  const qc = useQueryClient()

  const bulkCreateMutation = useMutation({
    mutationFn: async (list: BulkRow[]) => {
      const errors: string[] = []
      let created = 0
      for (const row of list) {
        try {
          await api.post('/users', { email: row.email, name: row.name, role: row.role })
          created++
        } catch (e: any) {
          errors.push(`${row.email}: ${e.response?.data?.message ?? e.message}`)
        }
      }
      return { created, errors } satisfies BulkResult
    },
    onSuccess: (data) => {
      setResult(data)
      qc.invalidateQueries({ queryKey: ['users'] })
    },
  })

  function addRow() {
    if (!newEmail.trim() || !newName.trim() || rows.length >= MAX_BULK_USERS) return
    setRows(prev => [...prev, { email: newEmail.trim(), name: newName.trim(), role: newRole }])
    setNewEmail(''); setNewName('')
  }

  // ── Result screen ──
  if (result) {
    return (
      <div className="modal-backdrop">
        <div className="modal-box w-full max-w-[420px]">
          <div className="px-6 py-4 flex items-start justify-between" style={{ borderBottom: '1px solid #E0E4EB' }}>
            <h2 className="text-[15px] font-semibold text-slate-900">Kết quả tạo tài khoản</h2>
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600"><X size={16} /></button>
          </div>
          <div className="px-6 py-5 space-y-4">
            <div className="text-center p-4 rounded-lg" style={{ background: '#F8F9FB', border: '1px solid #E0E4EB' }}>
              <p className="text-3xl font-extrabold" style={{ color: '#16a34a' }}>{result.created}</p>
              <p className="text-[12px] text-slate-500 mt-1 font-medium">tài khoản đã tạo thành công</p>
            </div>
            {result.errors.length > 0 && (
              <div className="rounded-lg p-3 bg-red-50 border border-red-100">
                <p className="text-[12px] font-semibold text-red-600 mb-2 flex items-center gap-1.5">
                  <AlertCircle size={13} /> Lỗi ({result.errors.length})
                </p>
                <ul className="space-y-1 max-h-40 overflow-y-auto">
                  {result.errors.map((err, i) => (
                    <li key={i} className="text-[11.5px] text-red-500">{err}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="px-6 py-4 flex justify-end" style={{ borderTop: '1px solid #E0E4EB', background: '#F8F9FB' }}>
            <button className="btn-primary" onClick={onClose}>Xong</button>
          </div>
        </div>
      </div>
    )
  }

  // ── Main form ──
  return (
    <div className="modal-backdrop">
      <div className="modal-box w-full max-w-[660px]">
        {/* Header */}
        <div className="px-6 py-4 flex items-start justify-between" style={{ borderBottom: '1px solid #E0E4EB' }}>
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900">Thêm nhiều người dùng</h2>
            <p className="text-[12px] text-slate-400 mt-0.5">Nhập danh sách người dùng cần tạo tài khoản</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 mt-0.5"><X size={16} /></button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Limit badge */}
          <p className="text-[12px] text-slate-500">
            Tối đa <strong className="text-slate-700">{MAX_BULK_USERS}</strong> người dùng mỗi lần
          </p>

          {/* Input row */}
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className="block text-[11px] font-medium text-slate-400 mb-1 uppercase tracking-wide">Email</label>
              <input
                className="input text-[13px]" placeholder="email@hcmiu.edu.vn"
                value={newEmail} onChange={e => setNewEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addRow()}
              />
            </div>
            <div className="flex-1">
              <label className="block text-[11px] font-medium text-slate-400 mb-1 uppercase tracking-wide">Họ và tên</label>
              <input
                className="input text-[13px]" placeholder="Nguyễn Văn A"
                value={newName} onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addRow()}
              />
            </div>
            <div className="shrink-0">
              <label className="block text-[11px] font-medium text-slate-400 mb-1 uppercase tracking-wide">Role</label>
              <select className="input text-[13px] w-28" value={newRole} onChange={e => setNewRole(e.target.value)}>
                {USER_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <button
              onClick={addRow}
              disabled={!newEmail.trim() || !newName.trim() || rows.length >= MAX_BULK_USERS}
              className="btn-primary text-[13px] shrink-0 disabled:opacity-40"
              style={{ paddingLeft: '16px', paddingRight: '16px', height: '38px' }}
            >
              Thêm
            </button>
          </div>

          {/* Table */}
          <div style={{ border: '1px solid #E0E4EB', borderRadius: '8px', overflow: 'hidden' }}>
            <div className="flex items-center justify-between px-4 py-2.5" style={{ background: '#F8F9FB', borderBottom: '1px solid #E0E4EB' }}>
              <span className="text-[12px] text-slate-500 font-medium">
                Người dùng:{' '}
                <span className={rows.length >= MAX_BULK_USERS ? 'text-red-500 font-bold' : 'text-[#0068FF] font-bold'}>
                  {rows.length}
                </span>{' '}/ {MAX_BULK_USERS} tối đa
              </span>
              {rows.length > 0 && (
                <button onClick={() => setRows([])} className="text-[11px] text-red-400 hover:text-red-600 font-medium">
                  Xóa tất cả
                </button>
              )}
            </div>
            <div className="overflow-auto" style={{ maxHeight: '220px' }}>
              <table className="w-full text-sm">
                <thead style={{ background: '#F8F9FB' }}>
                  <tr>
                    <th className="text-left px-4 py-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Email</th>
                    <th className="text-left px-4 py-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Họ và tên</th>
                    <th className="text-left px-4 py-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Role</th>
                    <th className="px-4 py-2 w-10" />
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-8 text-[13px] text-slate-400 italic">
                        Chưa có người dùng nào được thêm
                      </td>
                        </tr>
                      ) : rows.map((row, i) => (
                        <tr key={i} style={{ borderTop: '1px solid #F1F5F9' }} className="hover:bg-slate-50/60">
                          <td className="px-4 py-2.5 text-[13px] text-slate-700">{row.email}</td>
                          <td className="px-4 py-2.5 text-[13px] text-slate-700">{row.name}</td>
                          <td className="px-4 py-2.5">
                            <span className={row.role === 'lecturer' ? 'badge-lecturer' : 'badge-student'}>{row.role}</span>
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <button onClick={() => setRows(prev => prev.filter((_, idx) => idx !== i))}
                              className="p-1 text-slate-300 hover:text-red-500 transition-colors">
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

          {bulkCreateMutation.isError && (
            <p className="text-[12px] text-red-500 flex items-center gap-1.5">
              <AlertCircle size={13} /> {String(bulkCreateMutation.error)}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 flex items-center justify-between" style={{ borderTop: '1px solid #E0E4EB', background: '#F8F9FB' }}>
          <p className="text-[12px] text-slate-400">
            {rows.length > 0 ? `${rows.length} người dùng sẵn sàng tạo` : 'Thêm người dùng vào danh sách'}
          </p>
          <div className="flex gap-2">
            <button className="btn-secondary" onClick={onClose}>Hủy</button>
            <button
              className="btn-primary"
              disabled={rows.length === 0 || bulkCreateMutation.isPending}
              onClick={() => bulkCreateMutation.mutate(rows)}
            >
              {bulkCreateMutation.isPending ? 'Đang tạo…' : 'Tạo tài khoản'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Delete Confirm Modal ───────────────────────────────────────────────────────
function DeleteConfirmModal({
  target, onConfirm, onClose, isPending,
}: {
  target: { name: string; count?: number }
  onConfirm: () => void
  onClose: () => void
  isPending: boolean
}) {
  const isBulk = (target.count ?? 0) > 1
  return (
    <div className="modal-backdrop">
      <div className="modal-box w-full max-w-[360px]">
        <div className="px-6 pt-6 pb-4 flex flex-col items-center text-center gap-3">
          <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center">
            <Trash2 size={18} className="text-red-500" />
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900">
              {isBulk ? `Xóa ${target.count} người dùng?` : 'Xóa người dùng?'}
            </h2>
            <p className="text-[12.5px] text-slate-400 mt-1">
              {isBulk
                ? 'Hành động này không thể hoàn tác.'
                : <><strong className="text-slate-600">{target.name}</strong> sẽ bị xóa vĩnh viễn.</>}
            </p>
          </div>
        </div>
        <div className="px-6 py-4 flex gap-2 justify-end" style={{ borderTop: '1px solid #F1F5F9' }}>
          <button className="btn-secondary" onClick={onClose}>Hủy</button>
          <button className="btn-danger" disabled={isPending} onClick={onConfirm}>
            {isPending ? 'Đang xóa…' : 'Xóa'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Users Page ─────────────────────────────────────────────────────────────────
export default function UsersPage() {
  const [search, setSearch]             = useState('')
  const [roleFilter, setRoleFilter]     = useState('')
  const [activeFilter, setActiveFilter] = useState<string>('')
  const [page, setPage]                 = useState(0)
  const [pageSize, setPageSize]         = useState(20)
  const [editing, setEditing]           = useState<UserDTO | null>(null)
  const [addModal, setAddModal]         = useState<null | 'single' | 'bulk'>(null)
  const [addDropdown, setAddDropdown]   = useState(false)
  const [selected, setSelected]         = useState<Set<string>>(new Set())
  const [deleteTarget, setDeleteTarget] = useState<UserDTO | 'bulk' | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const qc = useQueryClient()

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node))
        setAddDropdown(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['users', search, roleFilter, activeFilter, page, pageSize],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), size: String(pageSize) })
      if (search) params.set('search', search)
      if (roleFilter) params.set('role', roleFilter)
      if (activeFilter !== '') params.set('active', activeFilter)
      return api.get<ApiResponse<{ content: UserDTO[]; page: Omit<Page<UserDTO>, 'content'> }>>(`/users?${params}`)
        .then(r => ({ content: r.data.data.content, ...r.data.data.page }))
    },
  })

  const toggleMutation = useMutation({
    mutationFn: (id: string) => api.put(`/users/${id}/toggle-active`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/users/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] })
      setDeleteTarget(null)
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      toast.error(msg ?? 'Failed to delete user')
    },
  })

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const results = await Promise.allSettled(ids.map(id => api.delete(`/users/${id}`)))
      const rejected = results.filter(r => r.status === 'rejected') as PromiseRejectedResult[]
      if (rejected.length > 0) {
        // Surface the actual backend reason (e.g. FK constraint) instead of a bare count
        const reasons = Array.from(new Set(rejected.map(r =>
          (r.reason as { response?: { data?: { message?: string } } })?.response?.data?.message
          ?? 'lỗi không xác định'
        )))
        throw new Error(`${rejected.length}/${ids.length} user(s) could not be deleted — ${reasons.join('; ')}`)
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] })
      setSelected(new Set())
      setDeleteTarget(null)
      toast.success('Users deleted successfully')
    },
    onError: (err: Error) => toast.error(err.message ?? 'Failed to delete users'),
  })

  const users      = data?.content ?? []
  const totalPages = data?.totalPages ?? 1
  const pageIds    = users.map(u => u.id)
  const allChecked = pageIds.length > 0 && pageIds.every(id => selected.has(id))
  const someChecked = pageIds.some(id => selected.has(id))

  function toggleAll() {
    setSelected(prev => {
      const next = new Set(prev)
      if (allChecked) pageIds.forEach(id => next.delete(id))
      else            pageIds.forEach(id => next.add(id))
      return next
    })
  }

  function toggleRow(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div className="p-8">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111] tracking-tight leading-none">Users</h1>
          <p className="text-slate-500 text-[13px] mt-1.5 font-medium">{data?.totalElements ?? 0} người dùng</p>
        </div>

        {/* Add user dropdown */}
        <div ref={dropdownRef} style={{ position: 'relative' }}>
          <button onClick={() => setAddDropdown(v => !v)} className="btn-primary flex items-center gap-2">
            <Plus size={14} />
            Thêm người dùng
            <ChevronDown size={12} style={{ transition: 'transform 0.15s', transform: addDropdown ? 'rotate(180deg)' : 'none' }} />
          </button>
          {addDropdown && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 6px)', right: 0, zIndex: 50,
              background: '#fff', border: '1px solid #E0E4EB', borderRadius: '8px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)', minWidth: '210px', padding: '4px',
            }}>
              <button onClick={() => { setAddModal('single'); setAddDropdown(false) }}
                className="flex items-start gap-3 w-full px-3 py-2.5 rounded-md text-left transition-colors hover:bg-slate-50">
                <UserPlus size={15} className="text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[13px] font-semibold text-slate-800">Thêm 1 người</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Nhập thông tin thủ công</p>
                </div>
              </button>
              <button onClick={() => { setAddModal('bulk'); setAddDropdown(false) }}
                className="flex items-start gap-3 w-full px-3 py-2.5 rounded-md text-left transition-colors hover:bg-slate-50">
                <Users size={15} className="text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[13px] font-semibold text-slate-800">Thêm nhiều người</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Nhập danh sách người dùng</p>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <input className="input w-64" placeholder="Search name, email, username…"
          value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} />
        <select className="input w-36" value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(0) }}>
          <option value="">All roles</option>
          {USER_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <select className="input w-36" value={activeFilter} onChange={e => { setActiveFilter(e.target.value); setPage(0) }}>
          <option value="">All status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {/* Bulk delete bar */}
      {selected.size > 0 && (
        <div className="flex items-center justify-between px-4 py-2.5 mb-2 rounded-lg"
          style={{ background: '#FEF2F2', border: '1px solid #FCA5A5' }}>
          <span className="text-[13px] font-medium text-red-700">
            Đã chọn <strong>{selected.size}</strong> người dùng
          </span>
          <div className="flex items-center gap-2">
            <button onClick={() => setSelected(new Set())}
              className="text-[12px] text-red-400 hover:text-red-600 font-medium">
              Bỏ chọn
            </button>
            <button onClick={() => setDeleteTarget('bulk')} className="btn-danger flex items-center gap-1.5 text-[12.5px]">
              <Trash2 size={12} /> Xóa {selected.size} người dùng
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead style={{ background: '#F8F9FB', borderBottom: '1px solid #E0E4EB' }}>
            <tr>
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={allChecked}
                  ref={el => { if (el) el.indeterminate = someChecked && !allChecked }}
                  onChange={toggleAll}
                  className="w-3.5 h-3.5 rounded accent-[#0068FF] cursor-pointer"
                />
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Name</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Email</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Role</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Status</th>
              <th className="px-4 py-3 w-24" />
            </tr>
          </thead>
          <tbody>
            {isPending ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-400">Loading…</td></tr>
            ) : isError ? (
              <tr><td colSpan={6} className="text-center py-12">
                <p className="text-red-500 font-medium">
                  Failed to load users — {(error as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'network or server error'}
                </p>
                <button className="btn-secondary mt-3" onClick={() => refetch()}>Retry</button>
              </td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-400">No users found</td></tr>
            ) : users.map(u => (
              <tr
                key={u.id}
                style={{ borderTop: '1px solid #F1F5F9', background: selected.has(u.id) ? '#F8F9FB' : undefined }}
                className="hover:bg-slate-50/60"
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(u.id)}
                    onChange={() => toggleRow(u.id)}
                    className="w-3.5 h-3.5 rounded accent-[#0068FF] cursor-pointer"
                  />
                </td>
                <td className="px-4 py-3 font-medium text-slate-800 text-[13px]">{u.name}</td>
                <td className="px-4 py-3 text-slate-400 text-xs">{u.email}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 flex-wrap">
                    {u.roles.length > 0 ? u.roles.map(r => roleBadge(r)) : <span className="text-slate-400 text-xs">—</span>}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={u.isActive ? 'badge-active' : 'badge-inactive'}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <button title="Edit" className="p-1.5 text-slate-900" onClick={() => setEditing(u)}>
                      <Pencil size={14} />
                    </button>
                    <button
                      title={u.isActive ? 'Deactivate' : 'Activate'}
                      className="p-1.5 text-slate-900"
                      onClick={() => toggleMutation.mutate(u.id)}
                      disabled={toggleMutation.isPending}
                    >
                      {u.isActive ? <Lock size={14} /> : <LockOpen size={14} />}
                    </button>
                    <button title="Delete" className="p-1.5 text-slate-900"
                      onClick={() => setDeleteTarget(u)}>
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

      {editing && <EditModal user={editing} onClose={() => setEditing(null)} />}
      {addModal === 'single' && <AddSingleModal onClose={() => setAddModal(null)} />}
      {addModal === 'bulk'   && <AddBulkModal   onClose={() => setAddModal(null)} />}

      {deleteTarget && deleteTarget !== 'bulk' && (
        <DeleteConfirmModal
          target={{ name: deleteTarget.name }}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          onClose={() => setDeleteTarget(null)}
          isPending={deleteMutation.isPending}
        />
      )}
      {deleteTarget === 'bulk' && (
        <DeleteConfirmModal
          target={{ name: '', count: selected.size }}
          onConfirm={() => bulkDeleteMutation.mutate(Array.from(selected))}
          onClose={() => setDeleteTarget(null)}
          isPending={bulkDeleteMutation.isPending}
        />
      )}
    </div>
  )
}
