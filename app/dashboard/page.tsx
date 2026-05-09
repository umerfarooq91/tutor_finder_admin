import { createClient } from '@/lib/supabase/server'

async function getStats() {
  const supabase = await createClient()
  const [
    { count: totalUsers },
    { count: totalTutors },
    { count: pendingTutors },
    { count: approvedTutors },
    { count: totalRequests },
    { count: pendingRequests },
  ] = await Promise.all([
    supabase.from('users').select('*', { count: 'exact', head: true }),
    supabase.from('tutor_profiles').select('*', { count: 'exact', head: true }),
    supabase.from('tutor_profiles').select('*', { count: 'exact', head: true }).eq('verification_status', 'pending'),
    supabase.from('tutor_profiles').select('*', { count: 'exact', head: true }).eq('verification_status', 'approved'),
    supabase.from('trial_requests').select('*', { count: 'exact', head: true }),
    supabase.from('trial_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
  ])
  return { totalUsers, totalTutors, pendingTutors, approvedTutors, totalRequests, pendingRequests }
}

export default async function DashboardPage() {
  const stats = await getStats()

  const cards = [
    { label: 'Total Users', value: stats.totalUsers ?? 0, icon: '👥', color: 'bg-blue-50 text-blue-700' },
    { label: 'Total Tutors', value: stats.totalTutors ?? 0, icon: '🎓', color: 'bg-purple-50 text-purple-700' },
    { label: 'Pending Approval', value: stats.pendingTutors ?? 0, icon: '⏳', color: 'bg-yellow-50 text-yellow-700' },
    { label: 'Approved Tutors', value: stats.approvedTutors ?? 0, icon: '✅', color: 'bg-green-50 text-green-700' },
    { label: 'Total Requests', value: stats.totalRequests ?? 0, icon: '📋', color: 'bg-indigo-50 text-indigo-700' },
    { label: 'Pending Requests', value: stats.pendingRequests ?? 0, icon: '🔔', color: 'bg-orange-50 text-orange-700' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Dashboard</h1>
      <p className="text-gray-500 text-sm mb-8">Overview of your platform</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ label, value, icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">{label}</span>
              <span className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg ${color}`}>
                {icon}
              </span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
