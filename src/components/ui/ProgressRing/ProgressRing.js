'use client';

import React from 'react';

export default function ProgressRing({
  size = 60,
  strokeWidth = 6,
  percentage = 0,
  color,
}) {
  const score = Math.min(100, Math.max(0, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Determine color based on score if not specified
  const getThemeColor = () => {
    if (color) return color;
    if (score >= 75) return '#10B981'; // Emerald Green (Premium)
    if (score >= 50) return '#3B82F6'; // Sky Blue (Vibrant)
    return '#EF4444'; // Red (Low)
  };

  const activeColor = getThemeColor();

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Track circle */}
        <circle
          stroke="rgba(107, 141, 166, 0.12)"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Progress circle */}
        <circle
          stroke={activeColor}
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.6s ease-out' }}
          strokeLinecap="round"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      {/* Percentage text in center */}
      <span
        style={{
          position: 'absolute',
          fontSize: size > 70 ? '0.95rem' : '0.8rem',
          fontWeight: '700',
          color: 'var(--color-text-primary)',
        }}
      >
        {score > 0 ? score.toFixed(0) : '—'}
      </span>
    </div>
  );
}
