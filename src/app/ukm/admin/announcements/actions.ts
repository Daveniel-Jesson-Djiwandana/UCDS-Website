'use server';

import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { verifyAdmin } from '@/app/ukm/admin/members/actions';
import type { Announcement } from '@/lib/types';

/**
 * Fetches all announcements (active & inactive) ordered by created_at desc.
 */
export async function getAdminAnnouncements(): Promise<Announcement[]> {
  const admin = await verifyAdmin();
  if (!admin) return [];

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as Announcement[];
}

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

/**
 * Creates a new announcement/quiz item.
 */
export async function createAnnouncement(
  title: string,
  description: string,
  linkUrl: string,
  isActive: boolean = true
): Promise<{ success: boolean; announcement?: Announcement; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  if (!title.trim()) return { success: false, error: 'Judul pengumuman harus diisi.' };
  if (!linkUrl.trim()) return { success: false, error: 'Link URL harus diisi.' };

  const finalUrl = normalizeUrl(linkUrl);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('announcements')
    .insert({
      title: title.trim(),
      description: description.trim() || null,
      link_url: finalUrl,
      is_active: isActive,
    })
    .select()
    .single();

  if (error) return { success: false, error: error.message };

  revalidatePath('/ukm/admin/announcements');
  revalidatePath('/ukm/admin');
  revalidatePath('/ukm/dashboard');
  return { success: true, announcement: data as Announcement };
}

/**
 * Updates an existing announcement.
 */
export async function updateAnnouncement(
  id: string,
  title: string,
  description: string,
  linkUrl: string,
  isActive: boolean
): Promise<{ success: boolean; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  if (!title.trim()) return { success: false, error: 'Judul pengumuman harus diisi.' };
  if (!linkUrl.trim()) return { success: false, error: 'Link URL harus diisi.' };

  const finalUrl = normalizeUrl(linkUrl);

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('announcements')
    .update({
      title: title.trim(),
      description: description.trim() || null,
      link_url: finalUrl,
      is_active: isActive,
    })
    .eq('id', id);

  if (error) return { success: false, error: error.message };

  revalidatePath('/ukm/admin/announcements');
  revalidatePath('/ukm/admin');
  revalidatePath('/ukm/dashboard');
  return { success: true };
}

/**
 * Quick toggles active status of an announcement.
 */
export async function toggleAnnouncementActive(
  id: string,
  currentActive: boolean
): Promise<{ success: boolean; is_active?: boolean; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();
  const nextState = !currentActive;
  const { error } = await supabase
    .from('announcements')
    .update({ is_active: nextState })
    .eq('id', id);

  if (error) return { success: false, error: error.message };

  revalidatePath('/ukm/admin/announcements');
  revalidatePath('/ukm/admin');
  revalidatePath('/ukm/dashboard');
  return { success: true, is_active: nextState };
}

/**
 * Deletes an announcement.
 */
export async function deleteAnnouncement(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('announcements')
    .delete()
    .eq('id', id);

  if (error) return { success: false, error: error.message };

  revalidatePath('/ukm/admin/announcements');
  revalidatePath('/ukm/admin');
  revalidatePath('/ukm/dashboard');
  return { success: true };
}
