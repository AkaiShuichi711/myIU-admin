import { useQuery } from '@tanstack/react-query'
import api from '../api/client'
import { ApiResponse, DashboardStatsDTO } from '../types'

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: string; color: string }) {
  return (
    <div className="card p-6 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-slate-900">{value.toLocaleString()}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  )
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function DashboardPage() {
  const { data, isPending } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get<ApiResponse<DashboardStatsDTO>>('/dashboard/stats').then(r => r.data.data),
  })

  if (isPending) {
    return (
      <div className="p-8 flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const stats = data!

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Dashboard</h1>
      <p className="text-slate-500 text-sm mb-8">Overview of myIU portal activity</p>

      {/* Stats grid */}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Users"    value={stats.totalUsers}     icon="👤" color="bg-blue-50" />
        <StatCard label="Students"       value={stats.totalStudents}  icon="🎓" color="bg-indigo-50" />
        <StatCard label="Lecturers"      value={stats.totalLecturers} icon="👨‍🏫" color="bg-purple-50" />
        <StatCard label="Active Courses" value={stats.totalCourses}   icon="📚" color="bg-green-50" />
        <StatCard label="Posts"          value={stats.totalPosts}     icon="📝" color="bg-orange-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent users */}
        <div className="card">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800">Recent Users</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {stats.recentUsers.map(u => (
              <div key={u.id} className="px-6 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-900">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
                <div className="text-right">
                  <span className={u.isActive ? 'badge-active' : 'badge-inactive'}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <p className="text-xs text-slate-400 mt-1">{formatDate(u.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent posts */}
        <div className="card">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800">Recent Posts</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {stats.recentPosts.map(p => (
              <div key={p.id} className="px-6 py-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{p.creatorName}</p>
                    <p className="text-xs text-slate-500 truncate">{p.caption || '(no caption)'}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-slate-400">❤️ {p.likeCount}</p>
                    <p className="text-xs text-slate-400">{formatDate(p.createdAt)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
