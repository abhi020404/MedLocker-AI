import { WifiOff, RefreshCw } from 'lucide-react';

export default function OfflineBanner() {
  return (
    <div className="offline-banner" role="alert">
      <WifiOff size={14} />
      <span>You're offline. Changes will sync when back online.</span>
      <RefreshCw size={12} />
    </div>
  );
}
