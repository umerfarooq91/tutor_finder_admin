'use client'

import { useState } from 'react'
import { updateTutorStatus } from '@/lib/actions'

type Status = 'approved' | 'rejected' | 'pending'

export default function TutorActions({
  tutorId,
  currentStatus,
}: {
  tutorId: string
  currentStatus: string
}) {
  const [loading, setLoading] = useState<Status | null>(null)

  async function handle(status: Status) {
    setLoading(status)
    try {
      await updateTutorStatus(tutorId, status)
    } catch (e) {
      alert('Error: ' + (e as Error).message)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="flex gap-2">
      {currentStatus !== 'approved' && (
        <button
          onClick={() => handle('approved')}
          disabled={loading !== null}
          className="px-3 py-1 text-xs font-medium rounded-md bg-green-50 text-green-700 hover:bg-green-100 disabled:opacity-50 transition-colors"
        >
          {loading === 'approved' ? '…' : 'Approve'}
        </button>
      )}
      {currentStatus !== 'rejected' && (
        <button
          onClick={() => handle('rejected')}
          disabled={loading !== null}
          className="px-3 py-1 text-xs font-medium rounded-md bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-50 transition-colors"
        >
          {loading === 'rejected' ? '…' : 'Reject'}
        </button>
      )}
      {currentStatus !== 'pending' && (
        <button
          onClick={() => handle('pending')}
          disabled={loading !== null}
          className="px-3 py-1 text-xs font-medium rounded-md bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50 transition-colors"
        >
          {loading === 'pending' ? '…' : 'Reset'}
        </button>
      )}
    </div>
  )
}
