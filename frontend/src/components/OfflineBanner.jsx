import { useEffect, useState } from "react";

// Shows a small banner when the browser goes offline, and another briefly
// when connection is restored. This gives the user honest feedback about
// the PWA's offline behaviour rather than silently failing requests.
export default function OfflineBanner() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      setJustReconnected(true);
      setTimeout(() => setJustReconnected(false), 3000);
    };
    const goOffline = () => setIsOnline(false);

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  if (!isOnline) {
    return (
      <div className="bg-amber-600 text-white text-xs text-center py-1.5 px-4">
        You're offline. Previously loaded pages are still available, but new bookings and updates need a connection.
      </div>
    );
  }

  if (justReconnected) {
    return (
      <div className="bg-teal-700 text-white text-xs text-center py-1.5 px-4">
        Back online.
      </div>
    );
  }

  return null;
}
