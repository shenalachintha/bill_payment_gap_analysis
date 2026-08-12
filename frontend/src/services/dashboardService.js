import apiClient from './apiClient';

/**
 * Service handling Dashboard API endpoints.
 */
const dashboardService = {
  /**
   * Fetches distinct available billing cycles.
   */
  getBillingCycles: async () => {
    const response = await apiClient.get('/dashboard/billing-cycles');
    return response.data;
  },

  /**
   * Fetches overall KPI metrics for the payment gap dashboard.
   */
  getMetrics: async (billingCycle = '') => {
    const params = billingCycle ? { billingCycle } : {};
    const response = await apiClient.get('/dashboard/metrics', { params });
    return response.data;
  },

  /**
   * Fetches weekly summary analytics across all 5 payment gap categories.
   */
  getWeeklySummary: async (billingCycle = '') => {
    const params = billingCycle ? { billingCycle } : {};
    const response = await apiClient.get('/dashboard/weekly-summary', { params });
    return response.data;
  },

  /**
   * Fetches recent transactions with optional category & billing cycle filtering.
   */
  getTransactions: async (category = '', billingCycle = '') => {
    const params = {};
    if (category) params.category = category;
    if (billingCycle) params.billingCycle = billingCycle;
    const response = await apiClient.get('/dashboard/transactions', { params });
    return response.data;
  },

  /**
   * Fetches a customer profile by account number.
   */
  getCustomerProfile: async (accountNo) => {
    const response = await apiClient.get(`/customer/search/${encodeURIComponent(accountNo)}`);
    return response.data;
  }
};

export default dashboardService;
