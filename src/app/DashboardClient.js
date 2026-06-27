'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { vendorApi } from '@/services/vendorApi';
import ROUTES from '@/constants/routes';
import BrandBadge from '@/components/Brand/BrandBadge';
import ProgressRing from '@/components/ui/ProgressRing/ProgressRing';
import { 
  Search, 
  RefreshCw, 
  Eye, 
  Plus, 
  AlertCircle, 
  Award, 
  Activity, 
  Database,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import '@/styles/dashboard.scss';

export default function DashboardClient() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [recomputingId, setRecomputingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Fetch vendors on component mount
  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await vendorApi.getVendors();
      if (Array.isArray(data)) {
        setVendors(data);
      } else {
        setVendors([]);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to fetch vendors from the backend.');
    } finally {
      setLoading(false);
    }
  };

  // Recompute single vendor's score
  const handleRecompute = async (vendorId) => {
    try {
      setRecomputingId(vendorId);
      setSuccessMessage(null);
      const updatedScore = await vendorApi.recomputeTrustScore(vendorId);
      
      // Update local state with the recomputed trust score
      setVendors((prev) =>
        prev.map((v) =>
          v.id === vendorId ? { ...v, trustScore: updatedScore } : v
        )
      );

      // Trigger a small toast message
      const vendorName = vendors.find((v) => v.id === vendorId)?.name || 'Vendor';
      setSuccessMessage(`Successfully recomputed Trust Score for "${vendorName}"!`);
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err) {
      console.error(err);
      alert(`Recompute failed: ${err.message}`);
    } finally {
      setRecomputingId(null);
    }
  };

  // Filter vendors based on search input
  const filteredVendors = useMemo(() => {
    if (!searchQuery.trim()) return vendors;
    const query = searchQuery.toLowerCase();
    return vendors.filter(
      (v) =>
        v.name.toLowerCase().includes(query) ||
        String(v.id).includes(query)
    );
  }, [vendors, searchQuery]);

  // Compute aggregate statistics
  const stats = useMemo(() => {
    const total = vendors.length;
    const computed = vendors.filter((v) => v.trustScore != null).length;
    const uncomputed = total - computed;

    let totalScoreSum = 0;
    vendors.forEach((v) => {
      if (v.trustScore?.finalScore) {
        totalScoreSum += v.trustScore.finalScore;
      }
    });

    const averageScore = computed > 0 ? (totalScoreSum / computed).toFixed(1) : '—';

    return {
      total,
      computed,
      uncomputed,
      averageScore,
    };
  }, [vendors]);

  // Map values to CSS pillar color
  const getPillarColor = (val) => {
    if (val >= 75) return '#10B981'; // green
    if (val >= 50) return '#3B82F6'; // blue
    return '#EF4444'; // red
  };

  return (
    <div className="admin-container">
      {/* Title Header */}
      <div className="page-title-section">
        <div>
          <h1 className="page-title">Vendor Trust Scores</h1>
          <p className="page-subtitle">
            Monitor and manage reliability signals, review sentiments, and computed trust indexes.
          </p>
        </div>
        <div>
          <button 
            className="btn btn-secondary" 
            onClick={fetchVendors} 
            disabled={loading}
            aria-label="Refresh vendor data"
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
            <span>Refresh Data</span>
          </button>
        </div>
      </div>

      {/* Toast Alert */}
      {successMessage && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid var(--color-in-stock)',
          color: 'var(--color-in-stock)',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '20px',
          fontSize: '14px',
          fontWeight: '500',
          transition: 'all 0.3s ease'
        }}>
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Aggregate Stats Row */}
      <div className="stats-cards-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper">
            <Database size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{loading ? '...' : stats.total}</div>
            <div className="stat-label">Total Vendors</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--color-in-stock)' }}>
            <Award size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{loading ? '...' : stats.computed}</div>
            <div className="stat-label">Scored Vendors</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', color: 'var(--color-out-stock)' }}>
            <AlertCircle size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{loading ? '...' : stats.uncomputed}</div>
            <div className="stat-label">Pending Calculation</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(59, 130, 246, 0.08)', color: 'var(--color-primary-light)' }}>
            <Activity size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{loading ? '...' : stats.averageScore}</div>
            <div className="stat-label">Average Trust Score</div>
          </div>
        </div>
      </div>

      {/* Controls: Search / Actions */}
      <div className="dashboard-controls">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-field"
            placeholder="Search vendors by name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div>
          <Link href={ROUTES.NEW_SIGNAL} className="btn btn-primary">
            <Plus size={16} />
            <span>Upload New Signal</span>
          </Link>
        </div>
      </div>

      {/* Vendor Table/List Section */}
      <div className="vendor-list-section">
        {loading ? (
          // Loading skeletons
          <div>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton-row">
                <div className="skeleton-box sk-avatar" />
                <div style={{ flex: 1 }}>
                  <div className="skeleton-box sk-title" />
                  <div className="skeleton-box sk-text" />
                </div>
                <div className="skeleton-box sk-circle" />
                <div className="skeleton-box sk-pill" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-out-stock)' }}>
            <AlertCircle size={32} style={{ marginBottom: '12px' }} />
            <p>{error}</p>
            <button className="btn btn-secondary" style={{ marginTop: '16px' }} onClick={fetchVendors}>
              Try Again
            </button>
          </div>
        ) : filteredVendors.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <AlertCircle size={32} style={{ marginBottom: '12px' }} />
            <p>No vendors found matching your criteria.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Vendor Info</th>
                  <th>Final score</th>
                  <th className="scores-column-grid">Pillar Scores (Sentiment, Recency, Vol, Reach)</th>
                  <th>Last Computed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredVendors.map((vendor) => {
                  const scoreObj = vendor.trustScore;
                  const hasScore = scoreObj != null;

                  return (
                    <tr key={vendor.id}>
                      {/* Vendor Meta Details */}
                      <td>
                        <div className="vendor-row-details">
                          <BrandBadge vendorName={vendor.name} size={42} />
                          <div className="vendor-details-info">
                            <span className="vendor-title">
                              {vendor.name.charAt(0).toUpperCase() + vendor.name.slice(1)}
                            </span>
                            <span className="vendor-products">
                              ID: {vendor.id} • {vendor.product_count ?? 0} products
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Final Trust Score Gauge */}
                      <td>
                        {hasScore ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <ProgressRing 
                              percentage={scoreObj.finalScore} 
                              size={52} 
                              strokeWidth={5} 
                            />
                            <span className="badge badge-success" style={{
                              color: getPillarColor(scoreObj.finalScore),
                              backgroundColor: `rgba(${getPillarColor(scoreObj.finalScore) === '#10B981' ? '16,185,129' : getPillarColor(scoreObj.finalScore) === '#3B82F6' ? '59,130,246' : '239,68,68'}, 0.1)`
                            }}>
                              {scoreObj.finalScore >= 75 ? 'Excellent' : scoreObj.finalScore >= 50 ? 'Average' : 'Critical'}
                            </span>
                          </div>
                        ) : (
                          <span className="badge badge-muted">Not Computed</span>
                        )}
                      </td>

                      {/* Pillar Scores Detail */}
                      <td className="scores-column-grid">
                        {hasScore ? (
                          <>
                            {/* Sentiment Score */}
                            <div className="score-pillar-mini">
                              <span className="pillar-name">Sentiment</span>
                              <span className="pillar-value">{scoreObj.sentimentScore.toFixed(0)}%</span>
                              <div className="pillar-bar-bg">
                                <div 
                                  className="pillar-bar-fill" 
                                  style={{ 
                                    width: `${scoreObj.sentimentScore}%`, 
                                    backgroundColor: getPillarColor(scoreObj.sentimentScore) 
                                  }} 
                                />
                              </div>
                            </div>
                            
                            {/* Recency Score */}
                            <div className="score-pillar-mini">
                              <span className="pillar-name">Recency</span>
                              <span className="pillar-value">{scoreObj.recencyScore.toFixed(0)}%</span>
                              <div className="pillar-bar-bg">
                                <div 
                                  className="pillar-bar-fill" 
                                  style={{ 
                                    width: `${scoreObj.recencyScore}%`, 
                                    backgroundColor: getPillarColor(scoreObj.recencyScore) 
                                  }} 
                                />
                              </div>
                            </div>

                            {/* Volume Score */}
                            <div className="score-pillar-mini">
                              <span className="pillar-name">Volume</span>
                              <span className="pillar-value">{scoreObj.volumeScore.toFixed(0)}%</span>
                              <div className="pillar-bar-bg">
                                <div 
                                  className="pillar-bar-fill" 
                                  style={{ 
                                    width: `${scoreObj.volumeScore}%`, 
                                    backgroundColor: getPillarColor(scoreObj.volumeScore) 
                                  }} 
                                />
                              </div>
                            </div>

                            {/* Reach Score */}
                            <div className="score-pillar-mini">
                              <span className="pillar-name">Reach</span>
                              <span className="pillar-value">{scoreObj.reachScore.toFixed(0)}%</span>
                              <div className="pillar-bar-bg">
                                <div 
                                  className="pillar-bar-fill" 
                                  style={{ 
                                    width: `${scoreObj.reachScore}%`, 
                                    backgroundColor: getPillarColor(scoreObj.reachScore) 
                                  }} 
                                />
                              </div>
                            </div>
                          </>
                        ) : (
                          <div style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>
                            Configure signals to enable scoring breakdown.
                          </div>
                        )}
                      </td>

                      {/* Last Calculated Timestamp */}
                      <td>
                        {hasScore ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
                            <Calendar size={14} />
                            <span>
                              {new Date(scoreObj.computedAt).toLocaleDateString()}
                            </span>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--color-text-muted)' }}>—</span>
                        )}
                      </td>

                      {/* Row Actions */}
                      <td>
                        <div className="actions-cell">
                          <Link 
                            href={ROUTES.VENDOR_DETAIL(vendor.id)}
                            className="action-icon-btn"
                            title="Manage Signals"
                          >
                            <Eye size={16} />
                          </Link>

                          <button
                            type="button"
                            className="action-icon-btn"
                            onClick={() => handleRecompute(vendor.id)}
                            title="Force Recompute Trust Score"
                            disabled={recomputingId !== null}
                          >
                            <RefreshCw 
                              size={15} 
                              className={recomputingId === vendor.id ? 'spin' : ''} 
                            />
                          </button>

                          <Link
                            href={`${ROUTES.NEW_SIGNAL}?vendorId=${vendor.id}`}
                            className="action-icon-btn"
                            title="Add Signal Source"
                          >
                            <Plus size={16} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
