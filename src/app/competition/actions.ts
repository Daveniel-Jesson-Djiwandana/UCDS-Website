'use server';

import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { CompetitionInsert, CompetitionUpdate } from '@/lib/types';

// ─── Auth ──────────────────────────────────────────────────────────────────

export async function adminSignIn(email: string, password: string) {
  try {
    console.log("=== SUPABASE AUTH DEBUG ===");
    console.log("URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);
    console.log("Key Length:", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.length ?? 0);
    
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      console.log("Auth Error Details:", error);
      return { success: false, error: error.message };
    }

    return { success: true, email: data.user.email };
  } catch (err: unknown) {
    console.error("Catch Exception in adminSignIn:", err);
    const message = err instanceof Error ? err.message : "Terjadi kesalahan internal koneksi.";
    return { success: false, error: message };
  }
}

export async function adminSignOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  revalidatePath('/competition');
  return { success: true };
}

export async function getAdminSession() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

// ─── CRUD ──────────────────────────────────────────────────────────────────

export async function createCompetition(payload: CompetitionInsert) {
  const supabase = await createSupabaseServerClient();

  // Verify admin is logged in
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { success: false, error: 'Unauthorized' };

  const { error } = await supabase.from('competitions').insert([payload]);
  if (error) return { success: false, error: error.message };

  revalidatePath('/competition');
  return { success: true };
}

export async function updateCompetition(id: string, payload: CompetitionUpdate) {
  const supabase = await createSupabaseServerClient();

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { success: false, error: 'Unauthorized' };

  const { error } = await supabase
    .from('competitions')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) return { success: false, error: error.message };

  revalidatePath('/competition');
  revalidatePath(`/competition/${id}`);
  return { success: true };
}

export async function deleteCompetition(id: string) {
  const supabase = await createSupabaseServerClient();

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { success: false, error: 'Unauthorized' };

  const { error } = await supabase.from('competitions').delete().eq('id', id);
  if (error) return { success: false, error: error.message };

  revalidatePath('/competition');
  return { success: true };
}

// ─── Public fetch ──────────────────────────────────────────────────────────

export async function fetchCompetitions() {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('competitions')
    .select('*')
    .order('date_start', { ascending: true });

  if (error) return [];
  return data;
}

export async function fetchCompetitionById(id: string) {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('competitions')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return null;
  return data;
}
