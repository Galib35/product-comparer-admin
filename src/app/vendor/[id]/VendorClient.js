'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { vendorApi } from '@/services/vendorApi';
import ROUTES from '@/constants/routes';
import BrandBadge from '@/components/Brand/BrandBadge';
import ProgressRing from '@/components/ui/ProgressRing/ProgressRing';
import { 
  ArrowLeft, 
  RefreshCw, 
  Trash2, 
  Edit, 
  Plus, 
  AlertCircle,
  Calendar,
  ThumbsUp,
  MessageSquare,
  Users,
  CheckCircle2,
  Sliders
} from 'lucide-react';
import '@/styles/vendor-detail.scss';

export default function VendorClient({ vendorId }) {
  const router = useRouter();
  const idNum = Number(vendorId);

  const [vendorData, setVendorData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recomputing, setRecomputing] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [deletingSource, setDeletingSource] = useState(null);

  useEffect(() => {
    fetchVendorDetails();
  }, [idNum]);

  const fetchVendorDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await vendorApi.getVendorSignals(idNum);
      if (data) {
        setVendorData(data);
      } else {
        setError('No vendor details found.');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to fetch vendor signals from backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecompute = async () => {
    try {
      setRecomputing(true);
      setSuccessMsg(null);
      const updatedScore = await vendorApi.recomputeTrustScore(idNum);
      
      // Update local state's trust score
      setVendorData(prev => ({
        ...prev,
        trustScore: updatedScore
      }));

      setSuccessMsg('Trust Score successfully recomputed!');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      console.error(err);
      alert(`Recomputation failed: ${err.message}`);
    } finally {
      setRecomputing(false);
    }
  };

  const handleDeleteSignal = async (source) => {
    if (!window.confirm(`Are you sure you want to delete the "${source}" signal source for this vendor? This will trigger a recomputation of the trust score.`)) {
      return;
    }

    try {
      setDeletingSource(source);
      setSuccessMsg(null);
      await vendorApi.deleteSignal(idNum, source);
      
      // Reload vendor data to get the updated signals list and recomputed score
      const updatedData = await vendorApi.getVendorSignals(idNum);
      setVendorData(updatedData);

      setSuccessMsg(`Signal source "${source}" successfully removed.`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      console.error(err);
      alert(`Failed to delete signal: ${err.message}`);
    } finally {
      setDeletingSource(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <RefreshCw size={36} className="spin" style={{ color: 'var(--color-primary)', marginBottom: '16px' }} />
        <p style={{ color: 'var(--color-text-secondary)', fontWeight: '500' }}>Loading vendor configuration...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-container">
        <div style={{ marginBottom: '24px' }}>
          <Link href={ROUTES.DASHBOARD} className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Back to Dashboard</span>
          </Link>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--color-out-stock)' }}>
          <AlertCircle size={40} style={{ marginBottom: '16px' }} />
          <h3>Error Loading Details</h3>
          <p style={{ marginTop: '8px', color: 'var(--color-text-secondary)' }}>{error}</p>
          <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={fetchVendorDetails}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const { name: vendorName, signals = [], trustScore } = vendorData;
  const hasScore = trustScore != null;

  // Render pillar scores progress bars with color matching
  const getPillarColor = (val) => {
    if (val >= 75) return '#10B981'; // Emerald
    if (val >= 50) return '#3B82F6'; // Sky Blue
    return '#EF4444'; // Red
  };

  const formattedName = vendorName.charAt(0).toUpperCase() + vendorName.slice(1);

  return (
    <div className="admin-container">
      {/* Back Button */}
      <div style={{ marginBottom: '24px' }}>
        <Link href={ROUTES.DASHBOARD} className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* Toast Alert */}
      {successMsg && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid var(--color-in-stock)',
          color: 'var(--color-in-stock)',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '24px',
          fontSize: '14px',
          fontWeight: '500'
        }}>
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Detail Header Info */}
      <section className="detail-header-card">
        <div className="vendor-meta-summary">
          <BrandBadge vendorName={vendorName} size={56} />
          <div className="vendor-title-wrapper">
            <h1 className="vendor-detail-name">{formattedName}</h1>
            <span className="vendor-detail-meta">
              Vendor ID: {idNum} • Contains {signals.length} Signal Source{signals.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className="btn btn-secondary"
            onClick={handleRecompute}
            disabled={recomputing || signals.length === 0}
            title={signals.length === 0 ? 'Need at least 1 signal to calculate' : ''}
          >
            <RefreshCw size={15} className={recomputing ? 'spin' : ''} />
            <span>Recompute Score</span>
          </button>
          <Link href={`${ROUTES.NEW_SIGNAL}?vendorId=${idNum}`} className="btn btn-primary">
            <Plus size={16} />
            <span>Add Signal Source</span>
          </Link>
        </div>
      </section>

      {/* Trust Score Breakdown */}
      <section className="score-breakdown-grid">
        {/* Left: Circular gauge */}
        <div className="final-score-overview">
          <h2 className="final-score-title">Final Trust Index</h2>
          {hasScore ? (
            <>
              <ProgressRing 
                percentage={trustScore.finalScore} 
                size={110} 
                strokeWidth={10} 
              />
              <span className="badge badge-success" style={{
                color: getPillarColor(trustScore.finalScore),
                backgroundColor: `rgba(${getPillarColor(trustScore.finalScore) === '#10B981' ? '16,185,129' : getPillarColor(trustScore.finalScore) === '#3B82F6' ? '59,130,246' : '239,68,68'}, 0.1)`,
                fontSize: '13px',
                padding: '4px 12px'
              }}>
                {trustScore.finalScore >= 75 ? 'Highly Trusted' : trustScore.finalScore >= 50 ? 'Fairly Reliable' : 'Low Trust Status'}
              </span>
              <div className="final-score-meta">
                Last calculated on {new Date(trustScore.computedAt).toLocaleDateString()} at {new Date(trustScore.computedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <div style={{ fontSize: '40px', color: 'var(--color-text-muted)' }}>—</div>
              <span className="badge badge-muted">Not Computed</span>
              <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', maxWidth: '180px' }}>
                No score computed yet. Please add a signal source.
              </p>
            </div>
          )}
        </div>

        {/* Right: Sub-pillar indicators */}
        <div className="pillar-scores-list">
          <h2 className="final-score-title" style={{ marginBottom: '8px', alignSelf: 'flex-start' }}>Pillar breakdown</h2>
          {hasScore ? (
            <div className="pillars-grid">
              {/* Sentiment Pillar */}
              <div className="pillar-detail-card">
                <div className="pillar-header">
                  <span className="pillar-label">Customer Sentiment</span>
                  <span className="pillar-value">{trustScore.sentimentScore.toFixed(1)}%</span>
                </div>
                <div className="pillar-progress-track">
                  <div 
                    className="pillar-progress-bar"
                    style={{ 
                      width: `${trustScore.sentimentScore}%`, 
                      backgroundColor: getPillarColor(trustScore.sentimentScore) 
                    }}
                  />
                </div>
                <p className="pillar-desc">Measures the ratio of positive reviews and comments across all platforms.</p>
              </div>

              {/* Recency Pillar */}
              <div className="pillar-detail-card">
                <div className="pillar-header">
                  <span className="pillar-label">Review Recency</span>
                  <span className="pillar-value">{trustScore.recencyScore.toFixed(1)}%</span>
                </div>
                <div className="pillar-progress-track">
                  <div 
                    className="pillar-progress-bar"
                    style={{ 
                      width: `${trustScore.recencyScore}%`, 
                      backgroundColor: getPillarColor(trustScore.recencyScore) 
                    }}
                  />
                </div>
                <p className="pillar-desc">Weighting based on negative review frequency in last 30d vs 180d.</p>
              </div>

              {/* Volume Pillar */}
              <div className="pillar-detail-card">
                <div className="pillar-header">
                  <span className="pillar-label">Feedback Volume</span>
                  <span className="pillar-value">{trustScore.volumeScore.toFixed(1)}%</span>
                </div>
                <div className="pillar-progress-track">
                  <div 
                    className="pillar-progress-bar"
                    style={{ 
                      width: `${trustScore.volumeScore}%`, 
                      backgroundColor: getPillarColor(trustScore.volumeScore) 
                    }}
                  />
                </div>
                <p className="pillar-desc">Measures total volume of user reviews and feedback comments compiled.</p>
              </div>

              {/* Reach Pillar */}
              <div className="pillar-detail-card">
                <div className="pillar-header">
                  <span className="pillar-label">Social Reach</span>
                  <span className="pillar-value">{trustScore.reachScore.toFixed(1)}%</span>
                </div>
                <div className="pillar-progress-track">
                  <div 
                    className="pillar-progress-bar"
                    style={{ 
                      width: `${trustScore.reachScore}%`, 
                      backgroundColor: getPillarColor(trustScore.reachScore) 
                    }}
                  />
                </div>
                <p className="pillar-desc">Evaluates followings size and average engagement rate per post.</p>
              </div>
            </div>
          ) : (
            <div style={{ color: 'var(--color-text-secondary)', fontSize: '14px', textAlign: 'center', padding: '24px' }}>
              <Sliders size={28} style={{ color: 'var(--color-text-muted)', marginBottom: '8px' }} />
              <p>Configure social proof signals to display computed sub-pillar breakdowns.</p>
            </div>
          )}
        </div>
      </section>

      {/* Signals Manager Table */}
      <section className="signals-section-card">
        <div className="signals-header-row">
          <h2 className="signals-title">Signal Records</h2>
          <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            Upserting records re-runs the trust pipeline automatically.
          </span>
        </div>

        {signals.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            <AlertCircle size={32} style={{ color: 'var(--color-text-muted)', marginBottom: '12px' }} />
            <p>No signal source records found for this vendor.</p>
            <Link href={`${ROUTES.NEW_SIGNAL}?vendorId=${idNum}`} className="btn btn-primary" style={{ marginTop: '16px' }}>
              <Plus size={16} />
              <span>Configure First Signal</span>
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Platform Source</th>
                  <th>Reviews (Pos / Neu / Neg)</th>
                  <th>Engagement (Followers)</th>
                  <th>Post Averages (Likes / Comments)</th>
                  <th>Recent (30d / 180d)</th>
                  <th>Last Sync</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {signals.map((sig) => {
                  const totalReviews = (sig.positiveReviews ?? 0) + (sig.neutralReviews ?? 0) + (sig.negativeReviews ?? 0);
                  const posPct = totalReviews > 0 ? ((sig.positiveReviews ?? 0) / totalReviews) * 100 : 0;
                  const neuPct = totalReviews > 0 ? ((sig.neutralReviews ?? 0) / totalReviews) * 100 : 0;
                  const negPct = totalReviews > 0 ? ((sig.negativeReviews ?? 0) / totalReviews) * 100 : 0;

                  return (
                    <tr key={sig.id}>
                      {/* Platform Source Name */}
                      <td>
                        <div className="signal-source-badge">
                          <div className="source-logo-circle">
                            {sig.source.slice(0, 2).toUpperCase()}
                          </div>
                          <span>{sig.source}</span>
                        </div>
                      </td>

                      {/* Review Sentiment Segmented Bar */}
                      <td>
                        <div className="sentiment-breakdown-row">
                          <div className="sentiment-numbers">
                            <span style={{ color: 'var(--color-in-stock)' }}>+{sig.positiveReviews}</span>
                            <span style={{ color: 'var(--color-low-stock)' }}>{sig.neutralReviews}</span>
                            <span style={{ color: 'var(--color-out-stock)' }}>-{sig.negativeReviews}</span>
                          </div>
                          <div className="sentiment-bar-multi">
                            <div className="bar-segment pos" style={{ width: `${posPct}%` }} title={`Positive: ${posPct.toFixed(0)}%`} />
                            <div className="bar-segment neu" style={{ width: `${neuPct}%` }} title={`Neutral: ${neuPct.toFixed(0)}%`} />
                            <div className="bar-segment neg" style={{ width: `${negPct}%` }} title={`Negative: ${negPct.toFixed(0)}%`} />
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                            Comments: {sig.positiveComments} (+), {sig.negativeComments} (-)
                          </div>
                        </div>
                      </td>

                      {/* Followers */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: '500' }}>
                          <Users size={14} style={{ color: 'var(--color-text-muted)' }} />
                          <span>{sig.followers ? sig.followers.toLocaleString() : '0'}</span>
                        </div>
                      </td>

                      {/* Average Post Likes & Comments */}
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <ThumbsUp size={12} />
                            <span>Likes: {sig.avgPostLikes ?? 0}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <MessageSquare size={12} />
                            <span>Comments: {sig.avgPostComments ?? 0}</span>
                          </div>
                        </div>
                      </td>

                      {/* Recent Positives & Negatives */}
                      <td>
                        <div style={{ fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <div>
                            <span style={{ color: 'var(--color-in-stock)', fontWeight: '600' }}>Pos:</span>{' '}
                            {sig.recentPositives30d} (30d) / {sig.recentPositives180d} (180d)
                          </div>
                          <div>
                            <span style={{ color: 'var(--color-out-stock)', fontWeight: '600' }}>Neg:</span>{' '}
                            {sig.recentNegatives30d} (30d) / {sig.recentNegatives180d} (180d)
                          </div>
                        </div>
                      </td>

                      {/* Sync Timestamp */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
                          <Calendar size={14} />
                          <span>
                            {new Date(sig.updatedAt || sig.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td>
                        <div className="actions-cell">
                          <Link
                            href={`${ROUTES.NEW_SIGNAL}?vendorId=${idNum}&source=${sig.source}`}
                            className="action-icon-btn"
                            title="Edit Platform Signal"
                          >
                            <Edit size={14} />
                          </Link>

                          <button
                            type="button"
                            className="action-icon-btn"
                            style={{ color: 'var(--color-out-stock)' }}
                            onClick={() => handleDeleteSignal(sig.source)}
                            title="Delete Platform Signal"
                            disabled={deletingSource !== null}
                          >
                            <Trash2 size={14} className={deletingSource === sig.source ? 'spin' : ''} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
