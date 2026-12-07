'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function NearMeButton() {
  const router = useRouter();
  const [state, setState] = useState<'idle' | 'locating' | 'error'>('idle');

  function locate() {
    if (!navigator.geolocation) {
      setState('error');
      return;
    }
    setState('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const params = new URLSearchParams({
          sort: 'nearest',
          lat: pos.coords.latitude.toFixed(5),
          lng: pos.coords.longitude.toFixed(5),
        });
        router.push(`/cafes?${params.toString()}`);
        setState('idle');
      },
      () => setState('error'),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 },
    );
  }

  return (
    <button
      type="button"
      onClick={locate}
      className="btn btn-outline !py-2.5 whitespace-nowrap"
      aria-live="polite"
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="8" cy="8" r="5.5" />
        <circle cx="8" cy="8" r="1.8" fill="currentColor" stroke="none" />
        <path d="M8 .8v2M8 13.2v2M.8 8h2M13.2 8h2" strokeLinecap="round" />
      </svg>
      {state === 'locating' ? 'Locating…' : state === 'error' ? 'Location blocked' : 'Near me'}
    </button>
  );
}
