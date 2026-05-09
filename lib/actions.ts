'use server'

import { revalidatePath } from 'next/cache'
import { createAdminClient } from './supabase/admin'

export async function updateTutorStatus(tutorProfileId: string, status: 'approved' | 'rejected' | 'pending') {
  const admin = createAdminClient()
  const { error } = await admin
    .from('tutor_profiles')
    .update({ verification_status: status })
    .eq('id', tutorProfileId)

  if (error) throw new Error(error.message)
  revalidatePath('/tutors')
}

export async function updateRequestStatus(requestId: string, status: 'accepted' | 'rejected' | 'pending') {
  const admin = createAdminClient()
  const { error } = await admin
    .from('trial_requests')
    .update({ status })
    .eq('id', requestId)

  if (error) throw new Error(error.message)
  revalidatePath('/requests')
}
