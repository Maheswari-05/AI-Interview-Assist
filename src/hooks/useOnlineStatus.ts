import { useState, useEffect, useCallback } from 'react';

export interface OnlineStatusState {
  isOnline: boolean;
  wasOnline: boolean;
  hasCheckedOnce: boolean;
  lastOnlineTime: number | null;
  connectionQuality?: 'good' | 'slow' | 'unknown';
}

/**
 * useOnlineStatus Hook
 * Detects online/offline status and provides connection quality information
 * Features:
 * - Real-time online/offline detection
 * - Connection quality monitoring
 * - Last online timestamp tracking
 * - Callbacks for status changes
 */
export function useOnlineStatus(
  onOnline?: () => void,
  onOffline?: () => void
): OnlineStatusState & {
  reconnect: () => Promise<boolean>;
  getStatusMessage: () => string;
} {
  const [state, setState] = useState<OnlineStatusState>(() => ({
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    wasOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    hasCheckedOnce: false,
    lastOnlineTime: Date.now(),
    connectionQuality: 'unknown',
  }));

  // Handle online event
  const handleOnline = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isOnline: true,
      wasOnline: true,
      lastOnlineTime: Date.now(),
      hasCheckedOnce: true,
    }));
    onOnline?.();
  }, [onOnline]);

  // Handle offline event
  const handleOffline = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isOnline: false,
      hasCheckedOnce: true,
    }));
    onOffline?.();
  }, [onOffline]);

  // Setup event listeners
  useEffect(() => {
    if (typeof window === 'undefined') return;

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [handleOnline, handleOffline]);

  // Check connection quality
  useEffect(() => {
    if (!state.isOnline || typeof navigator === 'undefined') return;

    const checkConnectionQuality = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);

        const start = performance.now();
        const response = await fetch('/api/health', {
          method: 'HEAD',
          signal: controller.signal,
        });
        const duration = performance.now() - start;
        clearTimeout(timeoutId);

        if (response.ok) {
          const quality = duration < 500 ? 'good' : 'slow';
          setState((prev) => ({
            ...prev,
            connectionQuality: quality,
          }));
        }
      } catch (error) {
        // Connection quality check failed
        setState((prev) => ({
          ...prev,
          connectionQuality: 'slow',
        }));
      }
    };

    checkConnectionQuality();
  }, [state.isOnline]);

  /**
   * Attempt to reconnect
   */
  const reconnect = useCallback(async (): Promise<boolean> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch('/api/health', {
        method: 'HEAD',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        handleOnline();
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  }, [handleOnline]);

  /**
   * Get user-friendly status message
   */
  const getStatusMessage = useCallback((): string => {
    if (!state.hasCheckedOnce) {
      return 'Checking connection...';
    }

    if (!state.isOnline) {
      return 'You are currently offline. Some features may be limited.';
    }

    if (state.connectionQuality === 'slow') {
      return 'Slow connection detected. Operations may take longer.';
    }

    return 'Connected';
  }, [state.hasCheckedOnce, state.isOnline, state.connectionQuality]);

  return {
    ...state,
    reconnect,
    getStatusMessage,
  };
}

export default useOnlineStatus;
