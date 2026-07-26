import { useState, useCallback, useEffect } from 'react';
import { apiClient, RequestOptions } from '../utils/apiClient.js';

export interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  isRetrying: boolean;
  retryCount: number;
}

export interface UseApiOptions extends RequestOptions {
  skip?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: Error) => void;
}

/**
 * useApi Hook
 * Simplifies API calls with built-in retry logic, error handling, and loading states
 */
export function useApi<T = any>(
  url: string | null,
  options: UseApiOptions = {}
): UseApiState<T> & { refetch: () => Promise<void> } {
  const { skip = false, onSuccess, onError, ...apiOptions } = options;

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!skip && url !== null);
  const [error, setError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);

  const fetchData = useCallback(async () => {
    if (!url) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setIsRetrying(retryCount > 0);

      const result = await apiClient(url, {
        method: 'GET',
        ...apiOptions,
      });

      setData(result);
      onSuccess?.(result);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      onError?.(error);
    } finally {
      setLoading(false);
      setIsRetrying(false);
    }
  }, [url, apiOptions, onSuccess, onError, retryCount]);

  useEffect(() => {
    if (!skip && url) {
      fetchData();
    }
  }, [url, skip, fetchData]);

  const refetch = useCallback(async () => {
    setRetryCount((prev) => prev + 1);
    await fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    isRetrying,
    retryCount,
    refetch,
  };
}

/**
 * useMutation Hook
 * Handle POST, PUT, DELETE, PATCH requests with retry logic
 */
export function useMutation<T = any>(
  method: 'POST' | 'PUT' | 'DELETE' | 'PATCH' = 'POST',
  options: UseApiOptions = {}
): {
  execute: (url: string, data?: any) => Promise<T>;
  loading: boolean;
  error: Error | null;
  data: T | null;
  reset: () => void;
} {
  const { onSuccess, onError, ...apiOptions } = options;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<T | null>(null);

  const execute = useCallback(
    async (url: string, body?: any): Promise<T> => {
      try {
        setLoading(true);
        setError(null);

        const result = await apiClient(url, {
          method,
          body,
          ...apiOptions,
        });

        setData(result);
        onSuccess?.(result);
        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        onError?.(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [method, apiOptions, onSuccess, onError]
  );

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setData(null);
  }, []);

  return {
    execute,
    loading,
    error,
    data,
    reset,
  };
}

export default useApi;
