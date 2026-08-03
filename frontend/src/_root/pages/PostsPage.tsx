import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api/client'
import { ApiResponse, Page, PostSummaryDTO } from '../../types'
import Pagination from '../../components/shared/Pagination'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function PostsPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(20)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const qc = useQueryClient()

  const { data, isPending } = useQuery({
    queryKey: ['posts', search, page, pageSize],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), size: String(pageSize) })
      if (search) params.set('search', search)
      return api.get<ApiResponse<Page<PostSummaryDTO>>>(`/posts?${params}`).then(r => r.data.data)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/posts/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['posts'] })
      toast.success('Post deleted')
    },
    onError: () => toast.error('Failed to delete post'),
  })

  const posts = data?.content ?? []
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111] tracking-tight leading-none">Posts</h1>
          <p className="text-[13px] text-slate-500 mt-1.5 font-medium">{data?.totalElements ?? 0} total</p>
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
                    title="Delete"
                    className="p-1.5 text-slate-900"
                    disabled={deleteMutation.isPending}
                    onClick={() => setDeleteTarget(p.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={totalPages} totalElements={data?.totalElements} pageSize={pageSize} onPageSizeChange={setPageSize} onChange={setPage} />

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 shadow-xl max-w-sm w-full mx-4 space-y-4">
            <p className="font-semibold text-slate-800">Are you sure?</p>
            <p className="text-sm text-slate-500">This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-50">Cancel</button>
              <button onClick={() => { deleteMutation.mutate(deleteTarget); setDeleteTarget(null) }} className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
