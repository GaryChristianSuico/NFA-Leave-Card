import { RefreshCw, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  isSyncing?: boolean;
}

export function OfflineIndicator({ isSyncing = false }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();

  if (isOnline && !isSyncing) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-status-banner"
      className={`no-print fixed bottom-4 left-4 z-40 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium shadow-md border ${
        isOnline
          ? 'bg-emerald-700 text-white border-emerald-800'
          : 'bg-amber-600 text-white border-amber-700'
      }`}
    >
      {isOnline ? (
        <>
          <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
          <span>Back online — Syncing offline changes...</span>
        </>
      ) : (
        <>
          <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Offline Mode — Viewing cached data; edits will sync when online.</span>
        </>
      )}
    </div>
  );
}
