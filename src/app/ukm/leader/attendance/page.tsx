import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { verifyTeamLeader, getTeamLeaderAttendanceData } from '@/app/ukm/leader/actions';
import TeamLeaderAttendanceView from '@/components/ukm/leader/TeamLeaderAttendanceView';

export const metadata: Metadata = {
  title: 'Input Absensi Tim | UCDS Team Leader',
  description: 'Halaman presensi presisi untuk Ketua Tim Home League UCDS.',
};

export const dynamic = 'force-dynamic';

export default async function TeamLeaderAttendancePage() {
  const profile = await verifyTeamLeader();

  // Route Guard: redirect non-team-leader to member dashboard
  if (!profile) {
    redirect('/ukm/dashboard');
  }

  const data = await getTeamLeaderAttendanceData();

  if (!data) {
    redirect('/ukm/dashboard');
  }

  return <TeamLeaderAttendanceView initialData={data} />;
}
