import { Link } from 'react-router-dom'
import { Users, BookOpen, TicketCheck, Activity, GraduationCap, Presentation, FileText, ShieldCheck } from 'lucide-react'
import { useGetStats } from '../../lib/react-query/queriesAndMutations'

const Tile = ({
  label, value, icon, to,
}: {
  label: string
  value: number | string | undefined
  icon: React.ReactNode
  to?: string
}) => {
  const inner = (
    <div className="card p-5 flex flex-col gap-3 hover:shadow-md">
      <div className="flex items-center justify-between">
        {icon}
        {to && <span className="text-xs text-slate-400 group-hover:text-slate-600">→</span>}
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800">
          {value === undefined ? (
            <span className="inline-block w-10 h-6 bg-slate-200 rounded animate-pulse" />
          ) : value}
        </p>
        <p className="text-xs text-slate-500 mt-0.5">{label}</p>
      </div>
    </div>
  )
  return to ? (
    <Link to={to} className="group">
      {inner}
    </Link>
  ) : inner
}

export default function DashboardPage() {
  const { data: stats } = useGetStats()

  const tiles = [
    {
      label: 'Total Users',
      value: stats?.totalUsers,
      icon: <div className="icon-chip"><Users size={17} /></div>,
      to: '/users',
    },
    {
      label: 'Active Users',
      value: stats?.activeUsers,
      icon: <div className="icon-chip"><ShieldCheck size={17} /></div>,
      to: '/users',
    },
    {
      label: 'Students',
      value: stats?.students,
      icon: <div className="icon-chip"><GraduationCap size={17} /></div>,
      to: '/users',
    },
    {
      label: 'Lecturers',
      value: stats?.lecturers,
      icon: <div className="icon-chip"><Presentation size={17} /></div>,
      to: '/users',
    },
    {
      label: 'Total Courses',
      value: stats?.totalCourses,
      icon: <div className="icon-chip"><BookOpen size={17} /></div>,
      to: '/courses',
    },
    {
      label: 'Active Courses',
      value: stats?.activeCourses,
      icon: <div className="icon-chip"><BookOpen size={17} /></div>,
      to: '/courses',
    },
    {
      label: 'Open Tickets',
      value: stats?.openTickets,
      // The one tile that warrants a real accent — it needs attention, unlike the others.
      icon: <div className="icon-chip icon-chip-alert"><TicketCheck size={17} /></div>,
      to: '/support',
    },
    {
      label: 'Active Sessions',
      value: stats?.activeSessions,
      icon: <div className="icon-chip"><Activity size={17} /></div>,
      to: '/sessions',
    },
    {
      label: 'Pending Forms',
      value: stats?.pendingForms,
      icon: <div className="icon-chip"><FileText size={17} /></div>,
      to: '/forms',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Platform overview — {import.meta.env.VITE_APP_NAME}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {tiles.map(t => (
          <Tile key={t.label} {...t} />
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <p className="text-sm font-semibold text-slate-700 mb-3">Quick actions</p>
        <div className="flex flex-wrap gap-2 text-sm">
          {[
            { to: '/users',     label: '+ Add user' },
            { to: '/courses',   label: '+ New course' },
            { to: '/support',   label: 'View open tickets' },
            { to: '/sessions',  label: 'Active sessions' },
          ].map(a => (
            <Link
              key={a.to}
              to={a.to}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
            >
              {a.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}