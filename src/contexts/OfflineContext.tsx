import React, { createContext, useContext } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';

interface OfflineContextType {
  isOnline: boolean;
  connectionQuality?: 'good' | 'slow' | 'unknown';
  getStatusMessage: () => string;
  reconnect: () => Promise<boolean>;
}

const OfflineContext = createContext<OfflineContextType | undefined>(undefined);

/**
 * OfflineProvider Component
 * Provides offline status to entire app tree
 */
export const OfflineProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isOnline, connectionQuality, getStatusMessage, reconnect } =
    useOnlineStatus();

  return (
    <OfflineContext.Provider
      value={{
        isOnline,
        connectionQuality,
        getStatusMessage,
        reconnect,
      }}
    >
      {children}
    </OfflineContext.Provider>
  );
};

/**
 * useOfflineContext Hook
 * Access offline status anywhere in the app
 */
export function useOfflineContext(): OfflineContextType {
  const context = useContext(OfflineContext);
  if (!context) {
    throw new Error(
      'useOfflineContext must be used within an OfflineProvider'
    );
  }
  return context;
}

export default OfflineContext;
