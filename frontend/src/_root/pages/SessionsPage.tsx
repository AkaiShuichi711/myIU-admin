import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api/client'
import {
  Monitor, Smartphone, Tablet, MapPin, Globe, Trash2,
  Loader2, ShieldCheck, ShieldOff, Users, Activity,
} from 'lucide-react'

type SessionDetailDTO = {
  id: string
  userId: string
  userName?: string
  userEmail?: string
  ipAddress?: string
  country?: string
  city?: string
  countryCode?: string
  // Precise location — only present if the user granted browser GPS
  // permission after login; reverse-geocoded down to province/district/ward.
  province?: string
  district?: string
  ward?: string
  browser?: string
  browserVersion?: string
  os?: string
  deviceType?: string
  revoked: boolean
  createdAt?: string
  lastActive?: string
}

type StatsDTO = { activeSessions: number; totalSessions: number }

function useSessionStats() {
  return useQuery<StatsDTO>({
    queryKey: ['session-stats'],
    queryFn: async () => {
      const r = await api.get<any>('/sessions/stats')
      return r.data?.data ?? r.data
    },
  })
}

function useSessions(page: number, size: number, showRevoked: boolean) {
  return useQuery({
    queryKey: ['admin-sessions', page, size, showRevoked],
    queryFn: async () => {
      const r = await api.get<any>('/sessions', {
        params: { page, size, showRevoked },
      })
      return r.data?.data ?? r.data
    },
    placeholderData: (prev: any) => prev,
  })
}

function useRevokeSession() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/sessions/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-sessions'] })
      qc.invalidateQueries({ queryKey: ['session-stats'] })
    },
  })
}

function DeviceIcon({ type }: { type?: string }) {
  const cls = 'text-slate-400'
  if (type === 'mobile') return <Smartphone size={14} className={cls} />
  if (type === 'tablet') return <Tablet size={14} className={cls} />
  return <Monitor size={14} className={cls} />
}

function timeAgo(isoStr?: string) {
  if (!isoStr) return '—'
  const diff = Date.now() - new Date(isoStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'Vừa xong'
  if (m < 60) return `${m} phút trước`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} giờ trước`
  const d = Math.floor(h / 24)
  return `${d} ngày trước`
}

function initials(name?: string) {
  if (!name) return '?'
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')
}

export default function SessionsPage() {
  const [page, setPage] = useState(0)
  const [showRevoked, setShowRevoked] = useState(false)
  const [revoking, setRevoking] = useState<string | null>(null)

  const { data: stats } = useSessionStats()
  const { data: paged, isPending } = useSessions(page, 30, showRevoked)
  const { mutateAsync: doRevoke } = useRevokeSession()

  const sessions: SessionDetailDTO[] = paged?.content ?? []
  const totalPages: number = paged?.totalPages ?? 1

  async function handleRevoke(id: string) {
    setRevoking(id)
    try { await doRevoke(id) } finally { setRevoking(null) }
  }

  return (
    <div className="p-6 flex flex-col gap-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Login Sessions</h1>
        <p className="text-xs text-slate-500 mt-0.5">Xem và quản lý phiên đăng nhập của tất cả người dùng</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Phiên đang hoạt động', value: stats?.activeSessions ?? '—', icon: <Activity size={16} /> },
          { label: 'Tổng phiên đăng nhập', value: stats?.totalSessions ?? '—', icon: <Users size={16} /> },
          { label: 'Đã thu hồi', value: ((stats?.totalSessions ?? 0) - (stats?.activeSessions ?? 0)) || '—', icon: <ShieldOff size={16} /> },
        ].map(stat => (
          <div key={stat.label} className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="icon-chip">{stat.icon}</div>
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <p className="text-sm font-semibold text-slate-800">Danh sách phiên đăng nhập</p>
          <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showRevoked}
              onChange={e => { setShowRevoked(e.target.checked); setPage(0) }}
              className="rounded"
            />
            Hiện phiên đã thu hồi
          </label>
        </div>

        {isPending ? (
          <div className="flex justify-center py-16">
            <Loader2 size={22} className="animate-spin text-[#0068FF]" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="py-16 text-center">
            <ShieldCheck size={32} className="text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">Không có phiên nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Người dùng', 'Thiết bị / Trình duyệt', 'Vị trí / IP', 'Thời gian', 'Trạng thái', ''].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 font-semibold text-slate-500 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {sessions.map(s => (
                  <tr key={s.id} className={`hover:bg-slate-50/50 transition-colors ${s.revoked ? 'opacity-50' : ''}`}>
                    {/* User */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                          style={{ background: 'linear-gradient(135deg,#0068FF,#2F398E)' }}
                        >
                          {initials(s.userName)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 truncate max-w-[140px]">{s.userName || '—'}</p>
                          <p className="text-slate-400 truncate max-w-[140px]">{s.userEmail || s.userId}</p>
                        </div>
                      </div>
                    </td>

                    {/* Device */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <DeviceIcon type={s.deviceType} />
                        <div>
                          <p className="font-medium text-slate-700">{s.browser || '—'}{s.browserVersion ? ` ${s.browserVersion}` : ''}</p>
                          <p className="text-slate-400">{s.os || '—'}</p>
                        </div>
                      </div>
                    </td>

                    {/* Location */}
                    <td className="px-4 py-3">
                      <div>
                        <div className="flex items-center gap-1 font-medium text-slate-700">
                          <Globe size={11} className="text-slate-400 shrink-0" />
                          {[s.ward, s.district, s.province].filter(Boolean).join(', ')
                            || (s.city === 'Resolving' || s.country === 'Resolving' ? 'Đang xác định...'
                            : s.city === 'Local' || s.country === 'Local Network' ? 'Mạng nội bộ'
                            : s.city && s.city !== 'Unknown' ? `${s.city}, ${s.country}` : s.country || '—')}
                        </div>
                        <div className="flex items-center gap-1 text-slate-400 mt-0.5">
                          <MapPin size={10} className="shrink-0" />
                          {s.ipAddress || '—'}
                        </div>
                      </div>
                    </td>

                    {/* Time */}
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-700">{timeAgo(s.lastActive)}</p>
                      <p className="text-slate-400">{s.createdAt ? new Date(s.createdAt).toLocaleDateString('vi-VN') : '—'}</p>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 font-semibold text-[10px] ${
                        s.revoked ? 'text-slate-400' : 'text-green-600'
                      }`}>
                        {s.revoked ? <><ShieldOff size={9} /> Thu hồi</> : <><ShieldCheck size={9} /> Hoạt động</>}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      {!s.revoked && (
                        <button
                          onClick={() => handleRevoke(s.id)}
                          disabled={revoking === s.id}
                          title="Thu hồi phiên"
                          className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-40"
                        >
                          {revoking === s.id
                            ? <Loader2 size={13} className="animate-spin" />
                            : <Trash2 size={13} />}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 hover:bg-slate-50 transition-colors"
            >
              Trước
            </button>
            <p className="text-xs text-slate-500">
              Trang {page + 1} / {totalPages}
            </p>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 hover:bg-slate-50 transition-colors"
            >
              Sau
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
