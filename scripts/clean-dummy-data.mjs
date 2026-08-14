import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return {};
  const content = fs.readFileSync(envPath, 'utf-8');
  const env = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [key, ...valueParts] = trimmed.split('=');
    if (key && valueParts.length > 0) {
      env[key.trim()] = valueParts.join('=').trim();
    }
  }
  return env;
}

const env = loadEnv();

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Error: NEXT_PUBLIC_SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY diperlukan di .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function cleanup() {
  console.log('🧹 Memulai Pembersihan Dummy Data (dummy1@ucds.test s/d dummy8@ucds.test)...\n');

  // 1. Get all dummy users
  const { data: usersData, error: listErr } = await supabase.auth.admin.listUsers();
  if (listErr) {
    console.error('❌ Gagal membaca daftar user:', listErr.message);
    return;
  }

  const dummyUsers = (usersData?.users || []).filter((u) => u.email?.endsWith('@ucds.test'));

  if (dummyUsers.length === 0) {
    console.log('ℹ️ Tidak ditemukan dummy user dengan domain @ucds.test.');
  } else {
    for (const u of dummyUsers) {
      console.log(`Menghapus dummy user: ${u.email} (${u.id})...`);
      // Deleting from auth.users automatically cascades delete to profiles, members, role_assignments
      const { error: delErr } = await supabase.auth.admin.deleteUser(u.id);
      if (delErr) {
        console.error(`  ✕ Gagal menghapus ${u.email}:`, delErr.message);
      } else {
        console.log(`  ✓ Berhasil dihapus.`);
      }
    }
  }

  // 2. Clean test weekly_sessions with motion 'THW regret the rise of influencer culture'
  console.log('\nMenghapus dummy weekly_session...');
  const { error: sessionDelErr } = await supabase
    .from('weekly_sessions')
    .delete()
    .eq('motion_materi', 'THW regret the rise of influencer culture');

  if (sessionDelErr) {
    console.error('  ✕ Gagal menghapus dummy session:', sessionDelErr.message);
  } else {
    console.log('  ✓ Dummy weekly_session berhasil dibersihkan.');
  }

  console.log('\n✨ PEMBERSIHAN SELESAI! Database UCDS kembali bersih tanpa data dummy.');
}

cleanup().catch((err) => {
  console.error('Fatal error saat cleanup:', err);
  process.exit(1);
});
