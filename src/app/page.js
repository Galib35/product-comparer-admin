import DashboardClient from './DashboardClient';

export const metadata = {
  title: 'Dashboard - PriceKhujo Vendor Admin',
  description: 'Overview of vendors and trust score calculation status.',
};

export default function DashboardPage() {
  return <DashboardClient />;
}
