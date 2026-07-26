import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';

interface OfflineModeIndicatorProps {
  position?: 'top' | 'bottom';
  variant?: 'inline' | 'banner' | 'floating';
  showConnectionQuality?: boolean;
}

/**
 * OfflineModeIndicator Component
 * Displays offline status and connection quality information
 * Features:
 * - Real-time online/offline status
 * - Connection quality indicator (good/slow)
 * - Auto-dismiss on reconnect
 * - Reconnect button
 * - Multiple display variants
 */
export const OfflineModeIndicator: React.FC<OfflineModeIndicatorProps> = ({
  position = 'top',
  variant = 'banner',
  showConnectionQuality = true,
}) => {
  const { isOnline, connectionQuality, reconnect, getStatusMessage } =
    useOnlineStatus();
  const [isVisible, setIsVisible] = useState(!isOnline);
  const [isReconnecting, setIsReconnecting] = useState(false);

  // Show/hide based on online status
  useEffect(() => {
    setIsVisible(!isOnline);
  }, [isOnline]);

  // Auto-hide after 3 seconds when coming back online
  useEffect(() => {
    if (isOnline && isVisible) {
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, isVisible]);

  const handleReconnect = async () => {
    setIsReconnecting(true);
    try {
      const success = await reconnect();
      if (success) {
        setIsVisible(false);
      }
    } finally {
      setIsReconnecting(false);
    }
  };

  if (!isVisible) return null;

  // Inline variant - subtle indicator
  if (variant === 'inline') {
    return (
      <div
        className={`
          inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium
          ${
            isOnline
              ? 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20'
              : 'bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20'
          }
        `}
      >
        {isOnline ? (
          <>
            <Wifi className="w-3 h-3" />
            <span>Online</span>
          </>
        ) : (
          <>
            <WifiOff className="w-3 h-3" />
            <span>Offline</span>
          </>
        )}
      </div>
    );
  }

  // Floating variant - fixed position alert
  if (variant === 'floating') {
    return (
      <div
        className={`
          fixed z-50 left-4 right-4 rounded-xl shadow-warm-lg
          max-w-sm mx-auto transition-all duration-300
          ${position === 'top' ? 'top-4' : 'bottom-4'}
          ${
            isOnline
              ? 'bg-[#22C55E] text-white'
              : 'bg-[#DC2626] text-white'
          }
        `}
      >
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              {isOnline ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <WifiOff className="w-5 h-5" />
              )}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm">
                {isOnline ? 'Back Online' : 'No Internet Connection'}
              </p>
              <p className="text-xs opacity-90 mt-1">{getStatusMessage()}</p>
            </div>
          </div>

          {!isOnline && (
            <button
              onClick={handleReconnect}
              disabled={isReconnecting}
              className="w-full py-2 px-3 rounded-lg bg-white/20 hover:bg-white/30 text-white font-medium text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isReconnecting ? 'Reconnecting...' : 'Try Again'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Banner variant - full-width banner
  return (
    <div
      className={`
        sticky ${position === 'top' ? 'top-0' : 'bottom-0'} z-40
        transition-all duration-300
        ${
          isOnline
            ? 'bg-[#22C55E]/95 text-white'
            : 'bg-[#DC2626]/95 text-white'
        }
      `}
    >
      <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex-shrink-0">
              {isOnline ? (
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
              ) : (
                <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm sm:text-base">
                {isOnline ? 'Connection Restored' : 'No Internet Connection'}
              </p>
              <p className="text-xs sm:text-sm opacity-90 mt-0.5">
                {getStatusMessage()}
                {showConnectionQuality &&
                  connectionQuality &&
                  connectionQuality !== 'unknown' &&
                  ` (${connectionQuality === 'good' ? 'Good' : 'Slow'} connection)`}
              </p>
            </div>
          </div>

          {!isOnline && (
            <button
              onClick={handleReconnect}
              disabled={isReconnecting}
              className="flex-shrink-0 px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30 text-white font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {isReconnecting ? 'Reconnecting...' : 'Retry'}
            </button>
          )}

          {isOnline && (
            <button
              onClick={() => setIsVisible(false)}
              className="flex-shrink-0 text-white hover:text-white/80 transition-colors"
              aria-label="Close"
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OfflineModeIndicator;
