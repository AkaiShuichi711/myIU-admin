import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import api from '../../lib/api/client'
import { ApiResponse, Page, NotificationDTO } from '../../types'
import Pagination from '../../components/shared/Pagination'
import { NOTIFICATION_TYPES, NOTIFICATION_TYPE_COLOR } from '../../constants/ui'

function BroadcastModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const [message, setMessage] = useState('')
  const [type, setType] = useState('system')
  const [linkTo, setLinkTo] = useState('')
  const [result, setResult] = useState<number | null>(null)
  const [error, setError] = useState('')

  const mutation = useMutation({
    mutationFn: () => api.post<ApiResponse<{ sent: number }>>('/notifications/broadcast', { message, type, linkTo: linkTo || null }),
    onSuccess: res => {
      setResult(res.data.data.sent)
      qc.invalidateQueries({ queryKey: ['admin-notifications'] })
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Failed to send')
    },
  })

  return (
    <div className="modal-backdrop">
      <div className="modal-box w-full max-w-md">
        <div className="modal-header">
          <h2 className="font-semibold text-slate-900">Broadcast Notification</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-error">{error}</div>}
          {result !== null && (
            <div className="alert-success">
              Sent to {result} users successfully.
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Message *</label>
            <textarea
              className="input"
              rows={3}
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Notification message visible to all users…"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
              <select className="input" value={type} onChange={e => setType(e.target.value)}>
                {NOTIFICATION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Link To (optional)</label>
              <input className="input" value={linkTo} onChange={e => setLinkTo(e.target.value)} placeholder="/courses" />
            </div>
          </div>
          <p className="text-xs text-slate-400">Leaving recipients empty will broadcast to ALL active users.</p>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Close</button>
          <button
            className="btn-primary flex items-center gap-2"
            disabled={!message || mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            <Send size={13} />
            {mutation.isPending ? 'Sending…' : 'Send to All'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function NotificationsAdminPage() {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(20)
  const [showModal, setShowModal] = useState(false)

  const { data, isPending } = useQuery({
    queryKey: ['admin-notifications', search, typeFilter, page, pageSize],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), size: String(pageSize) })
      if (search) params.set('search', search)
      if (typeFilter) params.set('type', typeFilter)
      return api.get<ApiResponse<Page<NotificationDTO>>>(`/notifications?${params}`).then(r => r.data.data)
    },
  })

  const notifications = data?.content ?? []
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111] tracking-tight leading-none">Notifications</h1>
          <p className="text-[13px] text-slate-500 mt-1.5 font-medium">{data?.totalElements ?? 0} total</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowModal(true)}>
          <Send size={14} /> Broadcast
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <input
          className="input w-64"
          placeholder="Search message or type…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0) }}
        />
        <select className="input w-44" value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(0) }}>
          <option value="">All types</option>
          {NOTIFICATION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Message</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Type</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Recipient</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Sent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isPending ? (
              <tr><td colSpan={5} className="text-center py-12 text-slate-400">Loading…</td></tr>
            ) : notifications.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12 text-slate-400">No notifications found</td></tr>
            ) : notifications.map(n => (
              <tr key={n.id} className="hover:bg-slate-50/50">
                <td className="px-4 py-3 max-w-sm">
                  <p className="text-slate-700 text-xs line-clamp-2">{n.message}</p>
                  {n.linkTo && <p className="text-[#0068FF] text-xs mt-0.5">{n.linkTo}</p>}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium ${NOTIFICATION_TYPE_COLOR[n.type] ?? 'bg-slate-100 text-slate-600'}`}>
                    {n.type}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500 text-xs font-mono">{n.userId.slice(0, 8)}…</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium ${n.read ? 'bg-slate-100 text-slate-500' : 'bg-blue-100 text-blue-700'}`}>
                    {n.read ? 'Read' : 'Unread'}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                  {new Date(n.createdAt).toLocaleDateString('vi-VN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={totalPages} totalElements={data?.totalElements} pageSize={pageSize} onPageSizeChange={setPageSize} onChange={setPage} />

      {showModal && <BroadcastModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
