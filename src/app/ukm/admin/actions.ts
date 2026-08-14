'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { verifyAdmin } from '@/app/ukm/admin/members/actions';
import type { AdminStatsSummary } from '@/lib/types';

/**
 * Fetches dashboard summary statistics for the Admin Panel main page.
 */
export async function getAdminDashboardStats(): Promise<AdminStatsSummary> {
  const admin = await verifyAdmin();
  if (!admin) {
    return {
      activeMembers: 0,
      totalMembers: 0,
      totalSessions: 0,
      publishedSessions: 0,
      activeAnnouncements: 0,
      totalAnnouncements: 0,
    };
  }

  const supabase = await createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();

  // Run stats queries in parallel
  const [membersRes, profilesRes, sessionsRes, announcementsRes] = await Promise.all([
    supabase.from('members').select('id, is_active'),
    adminClient.from('profiles').select('id'),
    supabase.from('weekly_sessions').select('id, status'),
    supabase.from('announcements').select('id, is_active'),
  ]);

  const activeMembers = (membersRes.data || []).filter((m) => m.is_active).length;
  const totalMembers = profilesRes.data?.length || activeMembers;

  const totalSessions = sessionsRes.data?.length || 0;
  const publishedSessions = (sessionsRes.data || []).filter((s) => s.status === 'published').length;

  const totalAnnouncements = announcementsRes.data?.length || 0;
  const activeAnnouncements = (announcementsRes.data || []).filter((a) => a.is_active).length;

  return {
    activeMembers,
    totalMembers,
    totalSessions,
    publishedSessions,
    activeAnnouncements,
    totalAnnouncements,
  };
}
