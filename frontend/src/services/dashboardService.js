import apiClient from './apiClient';

/**
 * Service handling Dashboard API endpoints.
 */
const dashboardService = {
  /**
   * Fetches overall KPI metrics for the payment gap dashboard.
   * @returns {Promise<{success: boolean, data: {totalBills: number, totalPayments: number, totalRevenue: number, averagePaymentGap: number, latePaymentPercentage: number}, message: string}>}
   */
  getMetrics: async () => {
    const response = await apiClient.get('/dashboard/metrics');
    return response.data;
  },

  /**
   * Fetches weekly summary analytics across all 5 payment gap categories.
   * @returns {Promise<{success: boolean, data: Array<{category: string, customerCount: number, percentage: number, totalRevenue: number, averageGapDays: number}>}>}
   */
  getWeeklySummary: async () => {
    const response = await apiClient.get('/dashboard/weekly-summary');
    return response.data;
  },

  /**
   * Fetches recent transactions with optional category filtering.
   * @param {string} [category] - Optional category filter (e.g. "Late", "1st Week")
   * @returns {Promise<{success: boolean, data: Array<object>}>}
   */
  getTransactions: async (category = '') => {
    const params = category ? { category } : {};
    const response = await apiClient.get('/dashboard/transactions', { params });
    return response.data;
  },

  /**
   * Fetches a customer profile by account number.
   * @param {string} accountNo - Customer account number.
   * @returns {Promise<{success: boolean, data: object}>}
   */
  getCustomerProfile: async (accountNo) => {
    const response = await apiClient.get(`/customer/search/${encodeURIComponent(accountNo)}`);
    return response.data;
  }
};

export default dashboardService;
