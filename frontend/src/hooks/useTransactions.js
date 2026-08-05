import { useCallback, useEffect, useRef, useState } from 'react';
import dashboardService from '../services/dashboardService';

const useTransactions = () => {
  const [category, setCategory] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cacheRef = useRef({});
  const requestIdRef = useRef(0);

  const fetchTransactions = useCallback(async (categoryFilter = '') => {
    const cacheKey = categoryFilter || 'ALL';
    const cachedValue = cacheRef.current[cacheKey];

    if (cachedValue) {
      setTransactions(cachedValue);
      setError(null);
      setLoading(false);
      return cachedValue;
    }

    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const response = await dashboardService.getTransactions(categoryFilter);

      if (requestId !== requestIdRef.current) return null;

      if (response && response.success) {
        const nextTransactions = response.data || [];
        cacheRef.current = {
          ...cacheRef.current,
          [cacheKey]: nextTransactions,
        };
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

  useEffect(() => {
    fetchTransactions(category);
  }, [category, fetchTransactions]);

  const refresh = useCallback(() => fetchTransactions(category), [category, fetchTransactions]);

  return {
    category,
    setCategory,
    transactions,
    loading,
    error,
    refresh,
  };
};

export default useTransactions;