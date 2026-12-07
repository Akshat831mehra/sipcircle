'use client';

import { useState } from 'react';
import { publicApiUrl } from '@/lib/api';
import { JAIPUR_LOCALITIES } from '@/lib/site';
import { ArrowUpRight } from './coffee-art';

type State = { status: 'idle' | 'submitting' | 'success' | 'error'; message?: string };

export function WaitlistForm() {
  const [state, setState] = useState<State>({ status: 'idle' });
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [locality, setLocality] = useState<string>(JAIPUR_LOCALITIES[0]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState({ status: 'submitting' });
    try {
      const res = await fetch(`${publicApiUrl}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          subject: `Founding member waitlist — ${locality}`,
          message: `I'd like early access to SipCircle in ${locality}, Jaipur. Phone: ${phone}. Please contact me when memberships open.`,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error?.message;
        setState({ status: 'error', message: Array.isArray(msg) ? msg[0] : msg ?? 'Could not join right now.' });
        return;
      }
      setState({ status: 'success', message: json?.message });
    } catch {
      setState({ status: 'error', message: 'Could not reach SipCircle. Try again in a moment.' });
    }
  }

  if (state.status === 'success') {
    return (
      <div className="rounded-2xl border border-paper/20 bg-paper/10 p-6">
        <p className="font-display text-2xl text-paper">You’re on the list.</p>
        <p className="mt-2 text-sm leading-relaxed text-paper/70">
          We’ve saved your interest for {locality}. We’ll message you when founding memberships open nearby — one
          honest note, nothing else.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-paper/15 bg-paper/[0.07] p-5 sm:p-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="waitlist-name" className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-paper/50">
            First name
          </label>
          <input
            id="waitlist-name"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Riya"
            className="w-full rounded-xl border border-paper/20 bg-espresso/40 px-4 py-3 text-sm text-paper placeholder:text-paper/30 focus:border-ember focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="waitlist-phone" className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-paper/50">
            Mobile
          </label>
          <input
            id="waitlist-phone"
            required
            inputMode="tel"
            pattern="[0-9+ ]{10,14}"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full rounded-xl border border-paper/20 bg-espresso/40 px-4 py-3 text-sm text-paper placeholder:text-paper/30 focus:border-ember focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="waitlist-locality" className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-paper/50">
            Your Jaipur neighbourhood
          </label>
          <select
            id="waitlist-locality"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            className="w-full appearance-none rounded-xl border border-paper/20 bg-espresso/40 px-4 py-3 text-sm text-paper focus:border-ember focus:outline-none"
          >
            {JAIPUR_LOCALITIES.map((l) => (
              <option key={l} value={l} className="bg-espresso text-paper">
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>
      <button
        type="submit"
        disabled={state.status === 'submitting'}
        className="btn btn-ember mt-4 w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        {state.status === 'submitting' ? 'Adding you…' : 'Join the founding circle'}
        {state.status !== 'submitting' && <ArrowUpRight />}
      </button>
      {state.status === 'error' ? <p className="mt-3 text-xs text-[#FFB59A]">{state.message}</p> : null}
      <p className="mt-3 text-center text-[0.65rem] leading-relaxed text-paper/40">
        No spam, no auto-renew surprises. We’ll only message you about Jaipur launch.
      </p>
    </form>
  );
}
