import VendorClient from './VendorClient';

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  return {
    title: `Vendor Signals - PriceKhujo Admin`,
    description: `Manage signal source data for vendor ID ${resolvedParams.id}`,
  };
}

export default async function VendorDetailPage({ params }) {
  const resolvedParams = await params;
  return <VendorClient vendorId={resolvedParams.id} />;
}
