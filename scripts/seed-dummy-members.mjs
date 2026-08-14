import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Parse .env.local file to load environment variables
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

if (!supabaseUrl) {
  console.error('❌ Error: NEXT_PUBLIC_SUPABASE_URL tidak ditemukan di .env.local');
  process.exit(1);
}

if (!serviceRoleKey) {
  console.error('\n❌ Error: SUPABASE_SERVICE_ROLE_KEY tidak ditemukan!');
  console.error('Silakan tambahkan SUPABASE_SERVICE_ROLE_KEY di file .env.local Anda:');
  console.error('Dapatkan dari: Supabase Dashboard → Project Settings → API → service_role secret key\n');
  console.error('Contoh baris di .env.local:');
  console.error('SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...\n');
  process.exit(1);
}

// Create admin Supabase client with service_role key
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function seed() {
  console.log('🚀 Memulai Seeding Dummy Members & Histori Session...\n');

  const dummyUsers = [
    { email: 'dummy1@ucds.test', name: 'Dummy Member 1' },
    { email: 'dummy2@ucds.test', name: 'Dummy Member 2' },
    { email: 'dummy3@ucds.test', name: 'Dummy Member 3' },
    { email: 'dummy4@ucds.test', name: 'Dummy Member 4' },
    { email: 'dummy5@ucds.test', name: 'Dummy Member 5' },
    { email: 'dummy6@ucds.test', name: 'Dummy Member 6' },
    { email: 'dummy7@ucds.test', name: 'Dummy Member 7' },
    { email: 'dummy8@ucds.test', name: 'Dummy Member 8' },
  ];

  const createdUserIds = [];

  for (const userDef of dummyUsers) {
    console.log(`Mengisi user: ${userDef.email}...`);

    // Check if user already exists
    const { data: existingList } = await supabase.auth.admin.listUsers();
    let userId = existingList?.users?.find((u) => u.email === userDef.email)?.id;

    if (!userId) {
      const { data: newUser, error: createErr } = await supabase.auth.admin.createUser({
        email: userDef.email,
        password: 'Password123!',
        email_confirm: true,
        user_metadata: { full_name: userDef.name },
      });

      if (createErr) {
        console.error(`  ✕ Gagal membuat auth user ${userDef.email}:`, createErr.message);
        continue;
      }
      userId = newUser.user.id;
    }

    createdUserIds.push({ id: userId, email: userDef.email, name: userDef.name });

    // Upsert into profiles
    const { error: profileErr } = await supabase.from('profiles').upsert({
      id: userId,
      full_name: userDef.name,
      email: userDef.email,
      role: 'member',
    });
    if (profileErr) console.error(`  ✕ Profile error:`, profileErr.message);

    // Upsert into members (active = true)
    const { error: memberErr } = await supabase.from('members').upsert({
      id: userId,
      is_active: true,
      updated_at: new Date().toISOString(),
    });
    if (memberErr) console.error(`  ✕ Member error:`, memberErr.message);
  }

  console.log(`\n✓ ${createdUserIds.length} dummy members aktif siap di database.`);

  if (createdUserIds.length < 8) {
    console.warn('⚠️ Kurang dari 8 user berhasil dibuat. Pastikan database terhubung.');
    return;
  }

  // Calculate last week date
  const lastWeekDate = new Date();
  lastWeekDate.setDate(lastWeekDate.getDate() - 7);
  const dateStr = lastWeekDate.toISOString().split('T')[0];

  console.log(`\nMembuat 1 published weekly_session untuk minggu lalu (${dateStr})...`);

  const { data: session, error: sessionErr } = await supabase
    .from('weekly_sessions')
    .insert({
      session_date: dateStr,
      session_type: 'sparring',
      motion_materi: 'THW regret the rise of influencer culture',
      status: 'published',
    })
    .select()
    .single();

  if (sessionErr) {
    console.error('❌ Gagal membuat weekly_session:', sessionErr.message);
    return;
  }

  console.log(`✓ Session terbuat (ID: ${session.id})`);

  // Assign 2 members per BP role (OG, OO, CG, CO)
  const roles = ['OG', 'OG', 'OO', 'OO', 'CG', 'CG', 'CO', 'CO'];
  const assignments = createdUserIds.slice(0, 8).map((user, idx) => ({
    session_id: session.id,
    member_id: user.id,
    role: roles[idx],
    is_representative: idx % 2 === 0, // Mark 1 per role as rep
  }));

  const { error: assignErr } = await supabase.from('role_assignments').insert(assignments);
  if (assignErr) {
    console.error('❌ Gagal insert role_assignments:', assignErr.message);
    return;
  }

  console.log('✓ 8 role assignments berhasil di-insert ke histori!');
  console.log('\n🎉 SEEDING SELESAI SANGAT SUKSES!');
  console.log('Sekarang Anda bisa mencoba tombol "Generate Rolling" di admin dashboard.\n');
}

seed().catch((err) => {
  console.error('Fatal error saat seeding:', err);
  process.exit(1);
});
