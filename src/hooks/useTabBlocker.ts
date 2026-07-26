import { useEffect, useState, useCallback } from 'react';

export interface TabBlockerState {
  isTabActive: boolean;
  tabSwitchCount: number;
  totalTimeTabInactive: number;
  lastFocusTime: number;
  isBlocked: boolean;
}

/**
 * useTabBlocker Hook
 * Prevents users from switching tabs/windows during critical activities (like interviews)
 * Tracks tab switching attempts and inactive time
 */
export function useTabBlocker(
  enabled: boolean = true,
  onTabSwitch?: (count: number) => void,
  onFocusLoss?: () => void
): TabBlockerState {
  const [state, setState] = useState<TabBlockerState>({
    isTabActive: true,
    tabSwitchCount: 0,
    totalTimeTabInactive: 0,
    lastFocusTime: Date.now(),
    isBlocked: enabled,
  });

  const [inactiveStartTime, setInactiveStartTime] = useState<number | null>(null);

  // Handle visibility change
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) {
      // Tab is now hidden
      setState((prev) => ({
        ...prev,
        isTabActive: false,
        tabSwitchCount: prev.tabSwitchCount + 1,
      }));
      onTabSwitch?.(state.tabSwitchCount + 1);
      onFocusLoss?.();
      setInactiveStartTime(Date.now());

      // Log tab switch
      console.warn('⚠️ User switched away from interview tab', {
        switchCount: state.tabSwitchCount + 1,
        timestamp: new Date().toISOString(),
      });
    } else {
      // Tab is now visible again
      const inactiveTime = inactiveStartTime ? Date.now() - inactiveStartTime : 0;
      setState((prev) => ({
        ...prev,
        isTabActive: true,
        totalTimeTabInactive: prev.totalTimeTabInactive + inactiveTime,
        lastFocusTime: Date.now(),
      }));
      setInactiveStartTime(null);
    }
  }, [state.tabSwitchCount, inactiveStartTime, onTabSwitch, onFocusLoss]);

  // Handle window focus/blur
  const handleWindowBlur = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isTabActive: false,
    }));
    setInactiveStartTime(Date.now());
    console.warn('⚠️ Interview window lost focus');
  }, []);

  const handleWindowFocus = useCallback(() => {
    const inactiveTime = inactiveStartTime ? Date.now() - inactiveStartTime : 0;
    setState((prev) => ({
      ...prev,
      isTabActive: true,
      totalTimeTabInactive: prev.totalTimeTabInactive + inactiveTime,
      lastFocusTime: Date.now(),
    }));
    setInactiveStartTime(null);
    console.log('✓ Interview window regained focus');
  }, [inactiveStartTime]);

  // Setup event listeners
  useEffect(() => {
    if (!enabled) return;

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    // Try to prevent keyboard shortcuts for tab switching (Alt+Tab on Windows/Linux, Cmd+Tab on Mac)
    const handleKeyDown = (e: KeyboardEvent) => {
      // Alt+Tab (Windows/Linux)
      if ((e.altKey || e.metaKey) && e.key === 'Tab') {
        e.preventDefault();
        console.warn('⚠️ Tab switching attempt blocked');
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, handleVisibilityChange, handleWindowBlur, handleWindowFocus]);

  // Update total inactive time while tab is inactive
  useEffect(() => {
    if (!state.isTabActive || !inactiveStartTime) return;

    const interval = setInterval(() => {
      setState((prev) => ({
        ...prev,
        totalTimeTabInactive:
          prev.totalTimeTabInactive + (Date.now() - (inactiveStartTime || 0)),
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [state.isTabActive, inactiveStartTime]);

  return {
    ...state,
    isBlocked: enabled,
  };
}

export default useTabBlocker;
