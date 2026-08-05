import apiClient from './apiClient';

const buildQuery = (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value != null) {
      params.append(key, value);
    }
  });

  const queryString = params.toString();
  return queryString ? `?${queryString}` : '';
};

const reportService = {
  getSummary: async (filters = {}) => {
    const response = await apiClient.get(`/reports/summary${buildQuery(filters)}`);
    return response.data;
  },

  getTransactions: async (filters = {}) => {
    const response = await apiClient.get(`/reports/transactions${buildQuery(filters)}`);
    return response.data;
  },

  getCustomerReport: async (accountNo) => {
    const response = await apiClient.get(`/reports/customer/${encodeURIComponent(accountNo)}`);
    return response.data;
  },

  exportTransactions: async (filters = {}, format = 'csv') => {
    const response = await apiClient.get(`/reports/transactions/export${buildQuery({ ...filters, format })}`, {
      responseType: 'blob',
    });
    return response;
  },

  exportSummary: async (filters = {}, format = 'csv') => {
    const response = await apiClient.get(`/reports/summary/export${buildQuery({ ...filters, format })}`, {
      responseType: 'blob',
    });
    return response;
  },

  exportCustomer: async (accountNo, format = 'pdf') => {
    const response = await apiClient.get(`/reports/customer/${encodeURIComponent(accountNo)}/export?format=${encodeURIComponent(format)}`, {
      responseType: 'blob',
    });
    return response;
  },
};

export default reportService;