import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Props {
  page: number          // 0-based
  totalPages: number
  totalElements?: number
  pageSize: number
  onPageSizeChange: (size: number) => void
  onChange: (page: number) => void
}

const PAGE_SIZES = [10, 20, 50, 100]

function getRange(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i)
  const pages: (number | '…')[] = [0]
  if (current > 2) pages.push('…')
  for (let i = Math.max(1, current - 1); i <= Math.min(total - 2, current + 1); i++) pages.push(i)
  if (current < total - 3) pages.push('…')
  pages.push(total - 1)
  return pages
}

export default function Pagination({
  page, totalPages, totalElements, pageSize, onPageSizeChange, onChange,
}: Props) {
  const total = totalElements ?? 0
  const from = total === 0 ? 0 : page * pageSize + 1
  const to   = Math.min((page + 1) * pageSize, total)
  const range = getRange(page, Math.max(totalPages, 1))

  return (
    <div
      className="flex items-center justify-between mt-0"
      style={{
        padding: '10px 16px',
        borderTop: '1px solid #E0E4EB',
        background: '#fff',
      }}
    >
      {/* Left — result count */}
      <span className="text-[12.5px] text-slate-400 whitespace-nowrap">
        Results view{' '}
        <span className="text-slate-700 font-medium">{from}–{to}</span>
        {' '}over{' '}
        <span className="text-slate-700 font-medium">{total}</span>
      </span>

      {/* Center — page numbers */}
      <div className="flex items-center gap-0.5">
        <button
          disabled={page === 0}
          onClick={() => onChange(page - 1)}
          className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={14} />
        </button>

        {range.map((p, i) =>
          p === '…' ? (
            <span key={`e${i}`} className="w-7 h-7 flex items-center justify-center text-xs text-slate-400">
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onChange(p as number)}
              className="w-7 h-7 flex items-center justify-center text-xs font-semibold transition-colors"
              style={{
                background: p === page ? '#0068FF' : 'transparent',
                color: p === page ? '#fff' : '#374151',
                borderRadius: '50%',
              }}
            >
              {(p as number) + 1}
            </button>
          )
        )}

        <button
          disabled={page >= Math.max(totalPages, 1) - 1}
          onClick={() => onChange(page + 1)}
          className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Right — page size */}
      <div className="flex items-center gap-2 whitespace-nowrap">
        <span className="text-[12.5px] text-slate-400">Number of results</span>
        <select
          value={pageSize}
          onChange={e => { onPageSizeChange(Number(e.target.value)); onChange(0) }}
          className="text-[12.5px] font-medium text-slate-700 border-none bg-transparent cursor-pointer focus:outline-none"
        >
          {PAGE_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
    </div>
  )
}
