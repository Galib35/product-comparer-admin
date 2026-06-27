import apiClient from './apiClient';

export const vendorApi = {
  /**
   * Fetch all vendors in the system.
   * Includes trustScore (if computed) and product_count.
   */
  getVendors() {
    return apiClient.get('/api/vendors');
  },

  /**
   * Fetch all signal records for a given vendor ID along with trust score.
   */
  getVendorSignals(vendorId) {
    return apiClient.get(`/api/vendors/${vendorId}/signals`);
  },

  /**
   * Create or update a signal record for a vendor.
   * Uses an upsert under the hood on [vendorId, source] constraint.
   */
  upsertSignal(vendorId, signalData) {
    return apiClient.post(`/api/vendors/${vendorId}/signals`, signalData);
  },

  /**
   * Update a specific signal record.
   */
  updateSignal(vendorId, source, signalData) {
    return apiClient.put(`/api/vendors/${vendorId}/signals/${source}`, signalData);
  },

  /**
   * Delete a signal record for a vendor and source.
   */
  deleteSignal(vendorId, source) {
    return apiClient.delete(`/api/vendors/${vendorId}/signals/${source}`);
  },

  /**
   * Fetch only the trust score breakdown for a vendor.
   */
  getTrustScore(vendorId) {
    return apiClient.get(`/api/vendors/${vendorId}/trust-score`);
  },

  /**
   * Recomputes the trust score for a vendor based on existing signals.
   */
  recomputeTrustScore(vendorId) {
    return apiClient.post(`/api/vendors/${vendorId}/trust-score/recompute`);
  },
};
