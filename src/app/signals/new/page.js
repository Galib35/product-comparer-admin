import { Suspense } from 'react';
import SignalFormClient from './SignalFormClient';

export const metadata = {
  title: 'Configure Signal Source - PriceKhujo Admin',
  description: 'Add or update social proof review signals for vendors.',
  keywords: 'configure signals, review metrics, admin signal, customer reviews, social proof metrics',
};

export default function NewSignalPage() {
  return (
    <Suspense fallback={
      <div className="admin-container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <p style={{ color: 'var(--color-text-secondary)' }}>Loading signal form...</p>
      </div>
    }>
      <SignalFormClient />
    </Suspense>
  );
}
