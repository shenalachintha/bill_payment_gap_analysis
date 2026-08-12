import { useCallback, useRef, useState } from 'react';
import dashboardService from '../services/dashboardService';

/**
 * useTransactions
 *
 * Transactions are fetched when `fetch()` is explicitly called (with optional billingCycle).
 * Category-pill filters are applied client-side so clicking a pill never triggers a new API request.
 */
const useTransactions = () => {
  const [category, setCategory] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const requestIdRef = useRef(0);

  /**
   * Fetch transactions from the dashboard API with optional billing cycle filter.
   */
  const fetch = useCallback(async (billingCycle = '') => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const response = await dashboardService.getTransactions('', billingCycle);

      if (requestId !== requestIdRef.current) return null;

      if (response && response.success) {
        const nextTransactions = response.data || [];
        setTransactions(nextTransactions);
        return nextTransactions;
      }

      setError(response?.message || 'Unexpected response from server.');
      setTransactions([]);
      return [];
    } catch (exception) {
      if (requestId !== requestIdRef.current) return null;

      setError(
        exception?.response?.data?.message ||
        exception?.message ||
        'Unable to load transactions.'
      );
      setTransactions([]);
      return [];
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const refresh = useCallback((billingCycle = '') => fetch(billingCycle), [fetch]);

  const reset = useCallback(() => {
    requestIdRef.current += 1;
    setTransactions([]);
    setError(null);
    setCategory('');
    setLoading(false);
  }, []);

  return {
    category,
    setCategory,
    transactions,
    loading,
    error,
    fetch,
    refresh,
    reset,
  };
};

export default useTransactions;