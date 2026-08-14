import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getMemberDashboardData } from '../actions';
import DashboardMemberView from './DashboardMemberView';

export const metadata: Metadata = {
  title: 'Dashboard | UKM UCDS',
  description: 'Dashboard anggota UKM Universitas Ciputra Debate Society.',
};

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ view_as?: string }>;
}

export default async function UKMDashboardPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const viewAsMemberId = resolvedSearchParams?.view_as;

  // Fetch dashboard data with server-side validation for view_as
  const dashboardData = await getMemberDashboardData(viewAsMemberId);

  if (!dashboardData) {
    redirect('/ukm/login');
  }

  return <DashboardMemberView data={dashboardData} />;
}
