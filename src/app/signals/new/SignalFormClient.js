'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { vendorApi } from '@/services/vendorApi';
import ROUTES from '@/constants/routes';
import { ArrowLeft, Save, AlertCircle, RefreshCw } from 'lucide-react';
import '@/styles/form.scss';

export default function SignalFormClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Query params
  const paramVendorId = searchParams.get('vendorId');
  const paramSource = searchParams.get('source');

  // Page States
  const [vendors, setVendors] = useState([]);
  const [loadingVendors, setLoadingVendors] = useState(true);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Form Fields
  const [vendorId, setVendorId] = useState('');
  const [source, setSource] = useState('facebook');
  const [customSource, setCustomSource] = useState('');
  const [positiveReviews, setPositiveReviews] = useState('0');
  const [negativeReviews, setNegativeReviews] = useState('0');
  const [neutralReviews, setNeutralReviews] = useState('0');
  const [positiveComments, setPositiveComments] = useState('0');
  const [negativeComments, setNegativeComments] = useState('0');
  const [followers, setFollowers] = useState('0');
  const [avgPostLikes, setAvgPostLikes] = useState('0');
  const [avgPostComments, setAvgPostComments] = useState('0');
  const [recentPositives30d, setRecentPositives30d] = useState('0');
  const [recentPositives180d, setRecentPositives180d] = useState('0');
  const [recentNegatives30d, setRecentNegatives30d] = useState('0');
  const [recentNegatives180d, setRecentNegatives180d] = useState('0');

  // Validation errors
  const [errors, setErrors] = useState({});

  // 1. Fetch all vendors on mount
  useEffect(() => {
    const loadVendors = async () => {
      try {
        setLoadingVendors(true);
        const data = await vendorApi.getVendors();
        if (Array.isArray(data)) {
          setVendors(data);
          
          // Preselect if query param exists
          if (paramVendorId) {
            setVendorId(paramVendorId);
          } else if (data.length > 0) {
            setVendorId(String(data[0].id));
          }
        }
      } catch (err) {
        console.error(err);
        setApiError('Failed to load vendors. Please check backend server.');
      } finally {
        setLoadingVendors(false);
      }
    };
    loadVendors();
  }, [paramVendorId]);

  // 2. Fetch existing signal data if in edit/update mode
  useEffect(() => {
    if (paramVendorId && paramSource) {
      const loadExistingSignal = async () => {
        try {
          setLoadingExisting(true);
          setIsEditMode(true);
          const data = await vendorApi.getVendorSignals(Number(paramVendorId));
          
          if (data && Array.isArray(data.signals)) {
            const match = data.signals.find(
              (sig) => sig.source.toLowerCase() === paramSource.toLowerCase()
            );

            if (match) {
              // Pre-fill form fields
              setSource(match.source);
              setPositiveReviews(String(match.positiveReviews ?? 0));
              setNegativeReviews(String(match.negativeReviews ?? 0));
              setNeutralReviews(String(match.neutralReviews ?? 0));
              setPositiveComments(String(match.positiveComments ?? 0));
              setNegativeComments(String(match.negativeComments ?? 0));
              setFollowers(String(match.followers ?? 0));
              setAvgPostLikes(String(match.avgPostLikes ?? 0));
              setAvgPostComments(String(match.avgPostComments ?? 0));
              setRecentPositives30d(String(match.recentPositives30d ?? 0));
              setRecentPositives180d(String(match.recentPositives180d ?? 0));
              setRecentNegatives30d(String(match.recentNegatives30d ?? 0));
              setRecentNegatives180d(String(match.recentNegatives180d ?? 0));
            } else {
              // If source mismatch, treat it as a new config but pre-fill vendor
              setIsEditMode(false);
            }
          }
        } catch (err) {
          console.error('Error loading existing signal data:', err);
          // Don't crash, just let them write it fresh
        } finally {
          setLoadingExisting(false);
        }
      };
      loadExistingSignal();
    }
  }, [paramVendorId, paramSource]);

  // Validation functions
  const validateForm = () => {
    const newErrors = {};

    if (!vendorId) {
      newErrors.vendorId = 'Vendor selection is required';
    }

    const finalSource = source === 'custom' ? customSource.trim() : source;
    if (!finalSource) {
      newErrors.source = 'Signal source identifier is required';
    } else if (finalSource.length < 2) {
      newErrors.source = 'Source must be at least 2 characters';
    }

    const validateNonNegativeInt = (val, fieldName) => {
      const num = Number(val);
      if (isNaN(num)) {
        newErrors[fieldName] = 'Must be a valid number';
      } else if (!Number.isInteger(num)) {
        newErrors[fieldName] = 'Must be an integer';
      } else if (num < 0) {
        newErrors[fieldName] = 'Must be non-negative';
      }
    };

    const validateNonNegativeFloat = (val, fieldName) => {
      const num = Number(val);
      if (isNaN(num)) {
        newErrors[fieldName] = 'Must be a valid number';
      } else if (num < 0) {
        newErrors[fieldName] = 'Must be non-negative';
      }
    };

    validateNonNegativeInt(positiveReviews, 'positiveReviews');
    validateNonNegativeInt(negativeReviews, 'negativeReviews');
    validateNonNegativeInt(neutralReviews, 'neutralReviews');
    validateNonNegativeInt(positiveComments, 'positiveComments');
    validateNonNegativeInt(negativeComments, 'negativeComments');
    validateNonNegativeInt(followers, 'followers');
    validateNonNegativeFloat(avgPostLikes, 'avgPostLikes');
    validateNonNegativeFloat(avgPostComments, 'avgPostComments');
    validateNonNegativeInt(recentPositives30d, 'recentPositives30d');
    validateNonNegativeInt(recentPositives180d, 'recentPositives180d');
    validateNonNegativeInt(recentNegatives30d, 'recentNegatives30d');
    validateNonNegativeInt(recentNegatives180d, 'recentNegatives180d');

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const finalSource = source === 'custom' ? customSource.toLowerCase().trim() : source.toLowerCase().trim();
    const payload = {
      positiveReviews: parseInt(positiveReviews) || 0,
      negativeReviews: parseInt(negativeReviews) || 0,
      neutralReviews: parseInt(neutralReviews) || 0,
      positiveComments: parseInt(positiveComments) || 0,
      negativeComments: parseInt(negativeComments) || 0,
      followers: parseInt(followers) || 0,
      avgPostLikes: parseFloat(avgPostLikes) || 0,
      avgPostComments: parseFloat(avgPostComments) || 0,
      recentPositives30d: parseInt(recentPositives30d) || 0,
      recentPositives180d: parseInt(recentPositives180d) || 0,
      recentNegatives30d: parseInt(recentNegatives30d) || 0,
      recentNegatives180d: parseInt(recentNegatives180d) || 0,
    };

    try {
      setSubmitting(true);
      setApiError(null);
      
      const vId = Number(vendorId);

      if (isEditMode) {
        // PUT /api/vendors/:vendorId/signals/:source
        await vendorApi.updateSignal(vId, finalSource, payload);
      } else {
        // POST /api/vendors/:vendorId/signals
        const fullPayload = {
          source: finalSource,
          ...payload
        };
        await vendorApi.upsertSignal(vId, fullPayload);
      }

      // Redirect back to vendor details page
      router.push(ROUTES.VENDOR_DETAIL(vId));
    } catch (err) {
      console.error(err);
      setApiError(err.message || 'Failed to submit signal form to the backend.');
    } finally {
      setSubmitting(false);
    }
  };

  const getCancelRoute = () => {
    if (vendorId) {
      return ROUTES.VENDOR_DETAIL(vendorId);
    }
    return ROUTES.DASHBOARD;
  };

  if (loadingVendors || loadingExisting) {
    return (
      <div className="admin-container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <RefreshCw size={36} className="spin" style={{ color: 'var(--color-primary)', marginBottom: '16px' }} />
        <p style={{ color: 'var(--color-text-secondary)', fontWeight: '500' }}>
          {loadingExisting ? 'Loading existing signal parameters...' : 'Loading vendors...'}
        </p>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="form-layout-wrapper">
        {/* Back Link */}
        <div style={{ marginBottom: '24px' }}>
          <Link href={getCancelRoute()} className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Cancel & Go Back</span>
          </Link>
        </div>

        {/* Form Card */}
        <div className="form-card">
          <header className="form-header">
            <h1 className="form-title">
              {isEditMode ? 'Edit Trust Signal Source' : 'Configure Trust Signal Source'}
            </h1>
            <p className="form-subtitle">
              Provide metrics from customer review portals, facebook groups, and online reviews.
            </p>
          </header>

          {apiError && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid var(--color-out-stock)',
              color: 'var(--color-out-stock)',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '24px',
              fontSize: '14px',
              fontWeight: '500'
            }}>
              <AlertCircle size={18} />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid">
            {/* 1. Vendor Selection */}
            <div className={`form-group ${errors.vendorId ? 'error' : ''}`}>
              <label htmlFor="vendor-select" className="form-label">Target Vendor</label>
              <select
                id="vendor-select"
                className="form-select"
                value={vendorId}
                onChange={(e) => setVendorId(e.target.value)}
                disabled={isEditMode || paramVendorId !== null}
              >
                <option value="">Select a vendor...</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name.charAt(0).toUpperCase() + v.name.slice(1)} (ID: {v.id})
                  </option>
                ))}
              </select>
              {errors.vendorId && <span className="form-error-msg">{errors.vendorId}</span>}
            </div>

            {/* 2. Signal Source */}
            <div className={`form-group ${errors.source ? 'error' : ''}`}>
              <label htmlFor="source-select" className="form-label">Signal Source Platform</label>
              <select
                id="source-select"
                className="form-select"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                disabled={isEditMode}
              >
                <option value="facebook">Facebook Group/Page</option>
                <option value="google">Google Maps Reviews</option>
                <option value="trustpilot">Trustpilot Profile</option>
                <option value="sitejabber">Sitejabber Profile</option>
                <option value="custom">Custom Source...</option>
              </select>
              
              {source === 'custom' && (
                <div className="custom-source-wrapper">
                  <label htmlFor="custom-source-input" className="form-label" style={{ fontSize: '12px', marginBottom: '4px', display: 'block' }}>
                    Custom Source Identifier Name
                  </label>
                  <input
                    id="custom-source-input"
                    type="text"
                    className="form-input"
                    placeholder="e.g. reddit, daraz, playstore"
                    value={customSource}
                    onChange={(e) => setCustomSource(e.target.value)}
                    disabled={isEditMode}
                  />
                </div>
              )}
              {errors.source && <span className="form-error-msg">{errors.source}</span>}
            </div>

            {/* 3. Review Sentiment Section */}
            <h3 className="form-section-title">Historical Review volume</h3>
            
            <div className="form-row-3">
              <div className={`form-group ${errors.positiveReviews ? 'error' : ''}`}>
                <label htmlFor="pos-reviews" className="form-label">Positive Reviews</label>
                <input
                  id="pos-reviews"
                  type="number"
                  className="form-input"
                  min="0"
                  value={positiveReviews}
                  onChange={(e) => setPositiveReviews(e.target.value)}
                />
                {errors.positiveReviews && <span className="form-error-msg">{errors.positiveReviews}</span>}
              </div>

              <div className={`form-group ${errors.neutralReviews ? 'error' : ''}`}>
                <label htmlFor="neu-reviews" className="form-label">Neutral Reviews</label>
                <input
                  id="neu-reviews"
                  type="number"
                  className="form-input"
                  min="0"
                  value={neutralReviews}
                  onChange={(e) => setNeutralReviews(e.target.value)}
                />
                {errors.neutralReviews && <span className="form-error-msg">{errors.neutralReviews}</span>}
              </div>

              <div className={`form-group ${errors.negativeReviews ? 'error' : ''}`}>
                <label htmlFor="neg-reviews" className="form-label">Negative Reviews</label>
                <input
                  id="neg-reviews"
                  type="number"
                  className="form-input"
                  min="0"
                  value={negativeReviews}
                  onChange={(e) => setNegativeReviews(e.target.value)}
                />
                {errors.negativeReviews && <span className="form-error-msg">{errors.negativeReviews}</span>}
              </div>
            </div>

            {/* 4. Recent Reviews logs */}
            <h3 className="form-section-title">Recent Feedback (Recency metrics)</h3>
            
            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" style={{ color: 'var(--color-in-stock)' }}>Positive (Last 30 days / 180 days)</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <div style={{ flex: 1 }} className={errors.recentPositives30d ? 'error' : ''}>
                    <input
                      type="number"
                      className="form-input"
                      min="0"
                      placeholder="30 days"
                      value={recentPositives30d}
                      onChange={(e) => setRecentPositives30d(e.target.value)}
                      title="Positives in 30 days"
                    />
                    {errors.recentPositives30d && <span className="form-error-msg">{errors.recentPositives30d}</span>}
                  </div>
                  <div style={{ flex: 1 }} className={errors.recentPositives180d ? 'error' : ''}>
                    <input
                      type="number"
                      className="form-input"
                      min="0"
                      placeholder="180 days"
                      value={recentPositives180d}
                      onChange={(e) => setRecentPositives180d(e.target.value)}
                      title="Positives in 180 days"
                    />
                    {errors.recentPositives180d && <span className="form-error-msg">{errors.recentPositives180d}</span>}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ color: 'var(--color-out-stock)' }}>Negative (Last 30 days / 180 days)</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <div style={{ flex: 1 }} className={errors.recentNegatives30d ? 'error' : ''}>
                    <input
                      type="number"
                      className="form-input"
                      min="0"
                      placeholder="30 days"
                      value={recentNegatives30d}
                      onChange={(e) => setRecentNegatives30d(e.target.value)}
                      title="Negatives in 30 days"
                    />
                    {errors.recentNegatives30d && <span className="form-error-msg">{errors.recentNegatives30d}</span>}
                  </div>
                  <div style={{ flex: 1 }} className={errors.recentNegatives180d ? 'error' : ''}>
                    <input
                      type="number"
                      className="form-input"
                      min="0"
                      placeholder="180 days"
                      value={recentNegatives180d}
                      onChange={(e) => setRecentNegatives180d(e.target.value)}
                      title="Negatives in 180 days"
                    />
                    {errors.recentNegatives180d && <span className="form-error-msg">{errors.recentNegatives180d}</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Comments Sentiment Section */}
            <h3 className="form-section-title">Comment volume</h3>
            
            <div className="form-row-3">
              <div className={`form-group ${errors.positiveComments ? 'error' : ''}`}>
                <label htmlFor="pos-comments" className="form-label">Positive Comments</label>
                <input
                  id="pos-comments"
                  type="number"
                  className="form-input"
                  min="0"
                  value={positiveComments}
                  onChange={(e) => setPositiveComments(e.target.value)}
                />
                {errors.positiveComments && <span className="form-error-msg">{errors.positiveComments}</span>}
              </div>

              <div className={`form-group ${errors.negativeComments ? 'error' : ''}`}>
                <label htmlFor="neg-comments" className="form-label">Negative Comments</label>
                <input
                  id="neg-comments"
                  type="number"
                  className="form-input"
                  min="0"
                  value={negativeComments}
                  onChange={(e) => setNegativeComments(e.target.value)}
                />
                {errors.negativeComments && <span className="form-error-msg">{errors.negativeComments}</span>}
              </div>

              <div className={`form-group ${errors.avgPostComments ? 'error' : ''}`}>
                <label htmlFor="avg-comments" className="form-label">Avg Comments / Post</label>
                <input
                  id="avg-comments"
                  type="number"
                  step="0.01"
                  className="form-input"
                  min="0"
                  value={avgPostComments}
                  onChange={(e) => setAvgPostComments(e.target.value)}
                />
                {errors.avgPostComments && <span className="form-error-msg">{errors.avgPostComments}</span>}
              </div>
            </div>

            {/* 6. Reach / Engagement */}
            <h3 className="form-section-title">Platform Reach & Engagement</h3>
            
            <div className="form-row-2">
              <div className={`form-group ${errors.followers ? 'error' : ''}`}>
                <label htmlFor="followers-input" className="form-label">Followers Count</label>
                <input
                  id="followers-input"
                  type="number"
                  className="form-input"
                  min="0"
                  value={followers}
                  onChange={(e) => setFollowers(e.target.value)}
                />
                {errors.followers && <span className="form-error-msg">{errors.followers}</span>}
              </div>

              <div className={`form-group ${errors.avgPostLikes ? 'error' : ''}`}>
                <label htmlFor="likes-input" className="form-label">Avg Likes / Post</label>
                <input
                  id="likes-input"
                  type="number"
                  step="0.01"
                  className="form-input"
                  min="0"
                  value={avgPostLikes}
                  onChange={(e) => setAvgPostLikes(e.target.value)}
                />
                {errors.avgPostLikes && <span className="form-error-msg">{errors.avgPostLikes}</span>}
              </div>
            </div>

            {/* Submit Action Row */}
            <div className="form-actions-row">
              <Link href={getCancelRoute()} className="btn btn-secondary" style={{ minWidth: '120px' }}>
                Cancel
              </Link>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
                style={{ minWidth: '180px' }}
              >
                {submitting ? (
                  <>
                    <RefreshCw size={15} className="spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={15} />
                    <span>{isEditMode ? 'Update Signal' : 'Create Signal'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
