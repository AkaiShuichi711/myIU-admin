import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api/client'
import { ApiResponse, Page, PostSummaryDTO } from '../types'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function PostsPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const qc = useQueryClient()

  const { data, isPending } = useQuery({
    queryKey: ['posts', search, page],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), size: '20' })
      if (search) params.set('search', search)
      return api.get<ApiResponse<Page<PostSummaryDTO>>>(`/posts?${params}`).then(r => r.data.data)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/posts/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['posts'] }),
  })

  const posts = data?.content ?? []
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Posts</h1>
          <p className="text-slate-500 text-sm">{data?.totalElements ?? 0} total</p>
        </div>
      </div>

      <div className="mb-6">
        <input
          className="input w-72"
          placeholder="Search caption or creator name…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0) }}
        />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Creator</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Caption</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Engagement</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Date</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isPending ? (
              <tr><td colSpan={5} className="text-center py-12 text-slate-400">Loading…</td></tr>
            ) : posts.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12 text-slate-400">No posts found</td></tr>
            ) : posts.map(p => (
              <tr key={p.id} className="hover:bg-slate-50/50">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{p.creatorName}</p>
                  <p className="text-slate-400 text-xs">{p.creatorEmail}</p>
                </td>
                <td className="px-4 py-3 max-w-xs">
                  <p className="text-slate-600 truncate">{p.caption || <span className="text-slate-400 italic">No caption</span>}</p>
                  {p.location && <p className="text-xs text-slate-400">📍 {p.location}</p>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-3 text-xs text-slate-500">
                    <span>❤️ {p.likeCount}</span>
                    <span>💬 {p.commentCount}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                  {formatDate(p.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <button
                    className="text-xs text-red-500 hover:text-red-700 font-medium"
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      if (confirm('Delete this post? This cannot be undone.')) {
                        deleteMutation.mutate(p.id)
                      }
                    }}
                  >
                    Delete
                  </button>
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
    </div>
  )
}
