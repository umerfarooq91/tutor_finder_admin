import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

type RequestRow = {
  id: string
  student_name: string
  preferred_date: string
  mode: string | null
  status: string
  created_at: string
  users: { full_name: string } | null
  tutor_profiles: { users: { full_name: string } | null } | null
  subjects: { name: string } | null
  class_levels: { name: string } | null
}

export default async function RequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  if (!status) redirect('/dashboard/requests?status=all')
  const supabase = await createClient()

  let query = supabase
    .from('trial_requests')
    .select(
      'id, student_name, preferred_date, mode, status, created_at, ' +
      'users!parent_user_id(full_name), ' +
      'tutor_profiles(users(full_name)), ' +
      'subjects(name), class_levels(name)'
    )
    .order('created_at', { ascending: false })

  if (status !== 'all') query = query.eq('status', status)
  const { data: requests } = await query

  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'accepted', label: 'Accepted' },
    { key: 'rejected', label: 'Rejected' },
  ]

  const statusBadge = (s: string) => {
    const map: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      accepted: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
    }
    return map[s] ?? 'bg-gray-100 text-gray-600'
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Trial Requests</h1>
      <p className="text-gray-500 text-sm mb-6">All trial class requests from parents</p>

      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {tabs.map(t => (
          <a
            key={t.key}
            href={`/dashboard/requests?status=${t.key}`}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              status === t.key ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            {t.label}
          </a>
        ))}
      </div>

      {!requests || requests.length === 0 ? (
        <div className="text-center py-16 text-gray-400">No requests found.</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left">
                <th className="px-4 py-3 font-medium text-gray-500">Parent</th>
                <th className="px-4 py-3 font-medium text-gray-500">Tutor</th>
                <th className="px-4 py-3 font-medium text-gray-500">Student</th>
                <th className="px-4 py-3 font-medium text-gray-500">Subject</th>
                <th className="px-4 py-3 font-medium text-gray-500">Date</th>
                <th className="px-4 py-3 font-medium text-gray-500">Mode</th>
                <th className="px-4 py-3 font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(requests as unknown as RequestRow[]).map(r => (
                <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-900 font-medium">{r.users?.full_name ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{r.tutor_profiles?.users?.full_name ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{r.student_name}</td>
                  <td className="px-4 py-3 text-gray-600">{r.subjects?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(r.preferred_date).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3 text-gray-500 capitalize">{r.mode ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge(r.status)}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
