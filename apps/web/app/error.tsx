'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('SipCircle web error:', error);
  }, [error]);

  return (
    <section className="py-24">
      <div className="wrap max-w-2xl text-center">
        <span className="eyebrow justify-center text-bark/50">
          <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Something spilled
        </span>
        <h1 className="mt-4 text-[2.8rem] leading-[0.98] tracking-[-0.05em] sm:text-[3.6rem]">
          We couldn’t pour this page.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[0.94rem] leading-relaxed text-bark/65">
          A temporary error stopped this page from loading. Try again; if it keeps happening, the café list may be
          waiting on the SipCircle API.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="btn btn-dark">
            Try again
          </button>
          <Link href="/" className="btn btn-outline">
            Back home
          </Link>
        </div>
      </div>
    </section>
  );
}
