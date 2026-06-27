'use client';

import React, { useState } from 'react';
import VENDORS from '@/constants/vendors';

export default function BrandBadge({ vendorName, size = 40 }) {
  const [error, setError] = useState(false);

  // Normalize vendor name to match our static metadata list
  const match = VENDORS.find(
    (v) =>
      v.slug === vendorName ||
      v.name.toLowerCase().replace(/\s+/g, '') ===
        vendorName.toLowerCase().replace(/\s+/g, '')
  );

  const displayName = match ? match.name : vendorName.charAt(0).toUpperCase() + vendorName.slice(1);
  const color = match ? match.color : '#1B4FD8';

  let logoUrl = match?.logo;
  if (!logoUrl) {
    logoUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
      displayName
    )}&background=${color.replace('#', '')}&color=fff&bold=true&size=100`;
  }

  const initial = displayName.charAt(0).toUpperCase();

  if (error || !logoUrl) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '8px',
          background: color,
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: '700',
          fontSize: `${size * 0.45}px`,
          boxShadow: 'var(--shadow-xs)',
          userSelect: 'none',
        }}
        title={displayName}
      >
        {initial}
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: '8px',
        overflow: 'hidden',
        background: 'var(--color-surface-solid)',
        border: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2px',
        boxShadow: 'var(--shadow-xs)',
      }}
      title={displayName}
    >
      <img
        src={logoUrl}
        alt={displayName}
        style={{
          maxWidth: '100%',
          maxHeight: '100%',
          objectFit: 'contain',
        }}
        onError={() => setError(true)}
      />
    </div>
  );
}
