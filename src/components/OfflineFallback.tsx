import React from 'react';
import { WifiOff, Wifi, RefreshCw } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';

interface OfflineFallbackProps {
  title?: string;
  description?: string;
  showRetry?: boolean;
  onRetry?: () => void;
  children?: React.ReactNode;
}

/**
 * OfflineFallback Component
 * Displays when critical features require internet connection
 * Shows cached data when available and allows retry
 */
export const OfflineFallback: React.FC<OfflineFallbackProps> = ({
  title = 'Offline',
  description = 'You are currently offline. Some features are unavailable.',
  showRetry = true,
  onRetry,
  children,
}) => {
  const { isOnline, reconnect } = useOnlineStatus();
  const [isRetrying, setIsRetrying] = React.useState(false);

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      if (onRetry) {
        await onRetry();
      } else {
        await reconnect();
      }
    } finally {
      setIsRetrying(false);
    }
  };

  if (isOnline) {
    return children ? <>{children}</> : null;
  }

  return (
    <div className="min-h-screen bg-[#F7EFE4] flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6 text-center">
        {/* Icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#DC2626]/10 border border-[#DC2626]/20">
          <WifiOff className="w-8 h-8 text-[#DC2626]" />
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-[#1C1917] font-heading">
            {title}
          </h1>
          <p className="text-[#57534E] leading-relaxed">{description}</p>
        </div>

        {/* Cached Data Notice */}
        <div className="p-4 rounded-xl bg-[#3B82F6]/5 border border-[#3B82F6]/20 text-left space-y-2">
          <p className="text-xs font-semibold text-[#3B82F6] uppercase tracking-wider">
            📱 Cached Data Available
          </p>
          <p className="text-sm text-[#57534E]">
            You can still view your previously loaded data and continue practicing offline. Your progress will sync when you reconnect.
          </p>
        </div>

        {/* Retry Button */}
        {showRetry && (
          <button
            onClick={handleRetry}
            disabled={isRetrying}
            className="w-full py-3 px-4 rounded-xl gradient-primary text-white font-semibold text-sm shadow-warm hover:shadow-warm-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <RefreshCw
              className={`w-4 h-4 ${isRetrying ? 'animate-spin' : ''}`}
            />
            <span>{isRetrying ? 'Checking Connection...' : 'Try Again'}</span>
          </button>
        )}

        {/* Tips */}
        <div className="space-y-3 text-left">
          <p className="text-xs font-semibold text-[#57534E] uppercase tracking-wider">
            💡 Offline Tips:
          </p>
          <ul className="space-y-2 text-sm text-[#57534E]">
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#B6844F]/10 flex items-center justify-center text-xs font-bold text-[#B6844F]">
                ✓
              </span>
              <span>View your interview history and past reports</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#B6844F]/10 flex items-center justify-center text-xs font-bold text-[#B6844F]">
                ✓
              </span>
              <span>Access cached analytics and progress data</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#B6844F]/10 flex items-center justify-center text-xs font-bold text-[#B6844F]">
                ✓
              </span>
              <span>Queue actions that will sync when online</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#DC2626]/10 flex items-center justify-center text-xs font-bold text-[#DC2626]">
                ✕
              </span>
              <span>Cannot start new interviews without connection</span>
            </li>
          </ul>
        </div>

        {/* Connection Status */}
        <div className="p-3 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/20 flex items-center justify-center gap-2">
          <WifiOff className="w-4 h-4 text-[#DC2626]" />
          <span className="text-sm font-medium text-[#DC2626]">
            Waiting for connection...
          </span>
        </div>
      </div>
    </div>
  );
};

export default OfflineFallback;
