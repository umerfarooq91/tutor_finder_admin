import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import TutorActions from '@/components/tutor-actions'

type TutorRow = {
  id: string
  verification_status: string
  city: string | null
  hourly_rate: number | null
  created_at: string
  users: { full_name: string; email: string } | null
  tutor_subjects: { subjects: { name: string } }[]
}

async function getTutors(status: string) {
  const supabase = await createClient()
  let query = supabase
    .from('tutor_profiles')
    .select('id, verification_status, city, hourly_rate, created_at, users(full_name, email), tutor_subjects(subjects(name))')
    .order('created_at', { ascending: false })

  if (status !== 'all') query = query.eq('verification_status', status)
  const { data } = await query
  return (data ?? []) as unknown as TutorRow[]
}

export default async function TutorsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  if (!status) redirect('/dashboard/tutors?status=pending')
  const tutors = await getTutors(status)

  const tabs = [
    { key: 'pending', label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
    { key: 'all', label: 'All' },
  ]

  const statusBadge = (s: string) => {
    const map: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
    }
    return map[s] ?? 'bg-gray-100 text-gray-700'
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Tutors</h1>
      <p className="text-gray-500 text-sm mb-6">Review and manage tutor applications</p>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {tabs.map(t => (
          <a
            key={t.key}
            href={`/dashboard/tutors?status=${t.key}`}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              status === t.key ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            {t.label}
          </a>
        ))}
      </div>

      {tutors.length === 0 ? (
        <div className="text-center py-16 text-gray-400">No tutors found.</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left">
                <th className="px-4 py-3 font-medium text-gray-500">Name</th>
                <th className="px-4 py-3 font-medium text-gray-500">Subjects</th>
                <th className="px-4 py-3 font-medium text-gray-500">City</th>
                <th className="px-4 py-3 font-medium text-gray-500">Rate</th>
                <th className="px-4 py-3 font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 font-medium text-gray-500">Joined</th>
                <th className="px-4 py-3 font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {tutors.map(t => (
                <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{t.users?.full_name ?? '—'}</p>
                    <p className="text-xs text-gray-400">{t.users?.email ?? '—'}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {t.tutor_subjects?.map(s => s.subjects?.name).filter(Boolean).join(', ') || '—'}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{t.city ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {t.hourly_rate ? `Rs ${t.hourly_rate.toLocaleString()}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge(t.verification_status)}`}>
                      {t.verification_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(t.created_at).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3">
                    <TutorActions tutorId={t.id} currentStatus={t.verification_status} />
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
