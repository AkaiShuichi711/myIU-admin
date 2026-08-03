import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ExternalLink, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api/client'
import { ApiResponse, Page, CommentDTO } from '../../types'
import Pagination from '../../components/shared/Pagination'

export default function CommentsPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(20)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const qc = useQueryClient()

  const { data, isPending } = useQuery({
    queryKey: ['comments', search, page, pageSize],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), size: String(pageSize) })
      if (search) params.set('search', search)
      return api.get<ApiResponse<Page<CommentDTO>>>(`/comments?${params}`).then(r => r.data.data)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/comments/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['comments'] })
      toast.success('Comment deleted')
    },
    onError: () => toast.error('Failed to delete comment'),
  })

  const comments = data?.content ?? []
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111] tracking-tight leading-none">Comments</h1>
          <p className="text-[13px] text-slate-500 mt-1.5 font-medium">{data?.totalElements ?? 0} total</p>
        </div>
      </div>

      <div className="flex gap-3 mb-6">
        <input
          className="input w-72"
          placeholder="Search by content or author…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0) }}
        />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Author</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Comment</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Post</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Date</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isPending ? (
              <tr><td colSpan={5} className="text-center py-12 text-slate-400">Loading…</td></tr>
            ) : comments.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12 text-slate-400">No comments found</td></tr>
            ) : comments.map(c => (
              <tr key={c.id} className="hover:bg-slate-50/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                      style={{ background: 'linear-gradient(135deg,#0068FF,#2F398E)' }}
                    >
                      {c.authorName?.[0]?.toUpperCase() ?? '?'}
                    </div>
                    <span className="font-medium text-slate-800 text-xs">{c.authorName}</span>
                  </div>
                </td>
                <td className="px-4 py-3 max-w-sm">
                  <p className="text-slate-700 text-xs line-clamp-2">{c.body}</p>
                </td>
                <td className="px-4 py-3">
                  <a
                    href={`#post-${c.postId}`}
                    className="flex items-center gap-1 text-[#0068FF] text-xs font-medium hover:underline"
                  >
                    <ExternalLink size={10} />
                    {c.postId.slice(0, 8)}…
                  </a>
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                  {new Date(c.createdAt).toLocaleDateString('vi-VN')}
                </td>
                <td className="px-4 py-3">
                  <button
                    title="Delete"
                    className="p-1.5 text-slate-900"
                    onClick={() => setDeleteTarget(c.id)}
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
