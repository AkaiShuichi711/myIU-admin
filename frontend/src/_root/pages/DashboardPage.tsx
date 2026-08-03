import { Link } from 'react-router-dom'
import { Users, BookOpen, TicketCheck, Activity, GraduationCap, Presentation, FileText, ShieldCheck } from 'lucide-react'
import { useGetStats } from '../../lib/react-query/queriesAndMutations'

const Tile = ({
  label, value, icon, color, to,
}: {
  label: string
  value: number | string | undefined
  icon: React.ReactNode
  color: string
  to?: string
}) => {
  const inner = (
    <div className={`rounded-xl border p-5 flex flex-col gap-3 transition-shadow hover:shadow-md ${color}`}>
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
      icon: <Users size={18} className="text-blue-500" />,
      color: 'bg-blue-50 border-blue-100',
      to: '/users',
    },
    {
      label: 'Active Users',
      value: stats?.activeUsers,
      icon: <ShieldCheck size={18} className="text-green-500" />,
      color: 'bg-green-50 border-green-100',
      to: '/users',
    },
    {
      label: 'Students',
      value: stats?.students,
      icon: <GraduationCap size={18} className="text-violet-500" />,
      color: 'bg-violet-50 border-violet-100',
      to: '/users',
    },
    {
      label: 'Lecturers',
      value: stats?.lecturers,
      icon: <Presentation size={18} className="text-orange-500" />,
      color: 'bg-orange-50 border-orange-100',
      to: '/users',
    },
    {
      label: 'Total Courses',
      value: stats?.totalCourses,
      icon: <BookOpen size={18} className="text-sky-500" />,
      color: 'bg-sky-50 border-sky-100',
      to: '/courses',
    },
    {
      label: 'Active Courses',
      value: stats?.activeCourses,
      icon: <BookOpen size={18} className="text-teal-500" />,
      color: 'bg-teal-50 border-teal-100',
      to: '/courses',
    },
    {
      label: 'Open Tickets',
      value: stats?.openTickets,
      icon: <TicketCheck size={18} className="text-red-400" />,
      color: 'bg-red-50 border-red-100',
      to: '/support',
    },
    {
      label: 'Active Sessions',
      value: stats?.activeSessions,
      icon: <Activity size={18} className="text-emerald-500" />,
      color: 'bg-emerald-50 border-emerald-100',
      to: '/sessions',
    },
    {
      label: 'Pending Forms',
      value: stats?.pendingForms,
      icon: <FileText size={18} className="text-amber-500" />,
      color: 'bg-amber-50 border-amber-100',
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
            { to: '/provision', label: '↑ Provision from Excel' },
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