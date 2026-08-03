import { useState } from 'react'
import { MessageCircle, CheckCircle2, Clock, AlertCircle, XCircle } from 'lucide-react'
import { useGetSupportTickets, useUpdateSupportStatus } from '../../lib/react-query/queriesAndMutations'
import type { SupportTicketDTO } from '../../types'
import Pagination from '../../components/shared/Pagination'

const STATUS_OPTIONS = ['open', 'in_progress', 'resolved', 'closed'] as const

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  open:        { label: 'Open',        color: 'bg-blue-100 text-blue-700',   icon: <Clock size={11} /> },
  in_progress: { label: 'In Progress', color: 'bg-yellow-100 text-yellow-700', icon: <AlertCircle size={11} /> },
  resolved:    { label: 'Resolved',    color: 'bg-green-100 text-green-700', icon: <CheckCircle2 size={11} /> },
  closed:      { label: 'Closed',      color: 'bg-slate-100 text-slate-500', icon: <XCircle size={11} /> },
}

function TicketDetailModal({ ticket, onClose }: { ticket: SupportTicketDTO; onClose: () => void }) {
  const update = useUpdateSupportStatus()
  const [status,   setStatus]   = useState(ticket.status)
  const [response, setResponse] = useState(ticket.response ?? '')

  function handleSave() {
    update.mutate(
      { id: ticket.id, req: { status, response: response || undefined } },
      { onSuccess: onClose }
    )
  }

  const cfg = STATUS_CONFIG[ticket.status] ?? STATUS_CONFIG.open

  return (
    <div className="modal-backdrop">
      <div className="modal-box w-full max-w-lg">
        <div className="modal-header">
          <div>
            <h2 className="font-semibold text-slate-900">Support Ticket</h2>
            <p className="text-xs text-slate-400 mt-0.5">{new Date(ticket.createdAt).toLocaleString('vi-VN')}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <div className="modal-body">
          {/* Submitter */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0"
              style={{ background: 'linear-gradient(135deg,#0068FF,#2F398E)' }}
            >
              {ticket.submitterName?.[0]?.toUpperCase() ?? '?'}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{ticket.submitterName}</p>
              <p className="text-xs text-slate-400">{ticket.submitterEmail}</p>
            </div>
            <span className={`ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>
              {cfg.icon} {cfg.label}
            </span>
          </div>

          {/* Ticket info */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-slate-400 mb-0.5">Service</p>
              <p className="text-sm font-medium text-slate-700">{ticket.service}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 mb-0.5">Need</p>
              <p className="text-sm font-medium text-slate-700">{ticket.need}</p>
            </div>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-0.5">Description</p>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{ticket.description}</p>
          </div>
          {ticket.attachmentUrl && (
            <a
              href={ticket.attachmentUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-[#0068FF] hover:underline"
            >
              View attachment ↗
            </a>
          )}

          {/* Admin response */}
          <hr className="border-slate-100" />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Update Status</label>
            <select className="input" value={status} onChange={e => setStatus(e.target.value as typeof STATUS_OPTIONS[number])}>
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Response (optional)</label>
            <textarea
              className="input"
              rows={3}
              value={response}
              onChange={e => setResponse(e.target.value)}
              placeholder="Reply to the user…"
            />
          </div>
          {ticket.response && (
            <div className="p-3 rounded-lg bg-green-50 border border-green-100">
              <p className="text-xs text-green-600 font-medium mb-0.5">Previous response:</p>
              <p className="text-sm text-slate-700">{ticket.response}</p>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Close</button>
          <button className="btn-primary" disabled={update.isPending} onClick={handleSave}>
            {update.isPending ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function SupportPage() {
  const [statusFilter, setStatusFilter] = useState('')
  const [search,   setSearch]   = useState('')
  const [page,     setPage]     = useState(0)
  const [pageSize, setPageSize] = useState(20)
  const [selected, setSelected] = useState<SupportTicketDTO | null>(null)

  const { data, isPending } = useGetSupportTickets({ status: statusFilter, search, page, size: pageSize })
  const tickets = data?.content ?? []

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-[22px] font-extrabold text-[#111111] tracking-tight leading-none">Support Tickets</h1>
        <p className="text-[13px] text-slate-500 mt-1.5 font-medium">{data?.totalElements ?? 0} tickets</p>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <input
          className="input w-64"
          placeholder="Search by name, email, service…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0) }}
        />
        <select className="input w-44" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(0) }}>
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Submitter</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Service</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Need</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600 max-w-[200px]">Description</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Submitted</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isPending ? (
              <tr><td colSpan={7} className="text-center py-12 text-slate-400">Loading…</td></tr>
            ) : tickets.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-12 text-slate-400">No tickets found</td></tr>
            ) : tickets.map(t => {
              const cfg = STATUS_CONFIG[t.status] ?? STATUS_CONFIG.open
              return (
                <tr key={t.id} className="hover:bg-slate-50/50 cursor-pointer" onClick={() => setSelected(t)}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                        style={{ background: 'linear-gradient(135deg,#0068FF,#2F398E)' }}
                      >
                        {t.submitterName?.[0]?.toUpperCase() ?? '?'}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800 leading-none">{t.submitterName}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{t.submitterEmail}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{t.service}</td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{t.need}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs max-w-[200px]">
                    <p className="line-clamp-2">{t.description}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>
                      {cfg.icon} {cfg.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                    {new Date(t.createdAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      className="p-1.5 rounded text-slate-400 hover:text-[#0068FF] hover:bg-blue-50 transition-colors"
                      title="View details"
                      onClick={e => { e.stopPropagation(); setSelected(t) }}
                    >
                      <MessageCircle size={13} />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={data?.totalPages ?? 1} totalElements={data?.totalElements} pageSize={pageSize} onPageSizeChange={setPageSize} onChange={setPage} />

      {selected && <TicketDetailModal ticket={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
