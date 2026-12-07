'use client';

import { useState } from 'react';
import Link from 'next/link';
import { publicApiUrl } from '@/lib/api';
import { JAIPUR_LOCALITIES } from '@/lib/site';
import { ArrowUpRight } from './coffee-art';

export function PartnerForm() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string>();
  const [cafeName, setCafeName] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('submitting');
    setError(undefined);
    const data = new FormData(e.currentTarget);
    const payload = {
      ownerName: String(data.get('ownerName') ?? '').trim(),
      businessName: String(data.get('businessName') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      phone: String(data.get('phone') ?? '').trim(),
      password: String(data.get('password') ?? ''),
      locality: String(data.get('locality') ?? ''),
      address: String(data.get('address') ?? '').trim(),
      gstNumber: String(data.get('gstNumber') ?? '').trim() || undefined,
      instagram: String(data.get('instagram') ?? '').trim() || undefined,
      description: String(data.get('description') ?? '').trim() || undefined,
    };
    setCafeName(payload.businessName);

    try {
      const res = await fetch(`${publicApiUrl}/partner/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message = json?.error?.message;
        setError(Array.isArray(message) ? message[0] : message ?? 'Could not submit your application.');
        setStatus('error');
        return;
      }
      setStatus('success');
    } catch {
      setError('Could not reach SipCircle. Try again in a moment.');
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="card p-8">
        <span className="eyebrow text-ember">Application received</span>
        <h3 className="mt-4 font-display text-3xl leading-tight">Welcome, {cafeName}.</h3>
        <p className="mt-3 text-sm leading-relaxed text-bark/65">
          Your café is in review. We verify FSSAI/GST details and menu basics, then help you set membership drinks and
          your per-redemption payout. Expect a reply within two working days.
        </p>
        <div className="mt-6 rounded-2xl bg-cream p-4 text-sm text-bark/70">
          <p className="font-medium text-ink">What happens next.</p>
          <p className="mt-1 text-[0.82rem]">
            We’ll verify your documents and menu, then agree your membership drinks and per-redemption payout with
            you before the founding cohort opens. Your partner account is created and ready for the console.
          </p>
          <Link href="/contact" className="btn btn-dark mt-4">
            Ask us anything <ArrowUpRight />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" name="ownerName" placeholder="Aarav Mehta" required minLength={2} />
        <Field label="Café name" name="businessName" placeholder="Amber & Oak" required minLength={2} />
        <Field label="Work email" name="email" type="email" placeholder="hello@yourcafe.in" required />
        <Field label="Phone" name="phone" type="tel" placeholder="+91 98765 43210" required minLength={10} />
        <div>
          <label htmlFor="locality" className="label">Jaipur locality</label>
          <select id="locality" name="locality" required className="input">
            {JAIPUR_LOCALITIES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <Field label="Set a password" name="password" type="password" placeholder="Minimum 8 characters" required minLength={8} />
        <div className="sm:col-span-2">
          <label htmlFor="address" className="label">Full address</label>
          <textarea id="address" name="address" required minLength={6} rows={2} className="input resize-none" placeholder="Shop number, street, locality, Jaipur" />
        </div>
        <Field label="GSTIN (optional)" name="gstNumber" placeholder="08ABCDE1234F1Z5" required={false} />
        <Field label="Instagram (optional)" name="instagram" placeholder="@yourcafe" required={false} />
        <div className="sm:col-span-2">
          <label htmlFor="description" className="label">What makes your café yours? (optional)</label>
          <textarea id="description" name="description" rows={3} className="input resize-none" placeholder="Roastery, bakery, courtyard, filter coffee..." />
        </div>
      </div>

      <label className="mt-5 flex items-start gap-3 text-[0.75rem] leading-relaxed text-bark/60">
        <input type="checkbox" required className="mt-0.5 h-4 w-4 accent-[#CF5A27]" />
        <span>
          I can share FSSAI and business documents for verification, and I agree to SipCircle’s{' '}
          <Link href="/legal/terms" className="link-underline">partner terms</Link> and{' '}
          <Link href="/legal/privacy" className="link-underline">privacy policy</Link>.
        </span>
      </label>

      <button type="submit" disabled={status === 'submitting'} className="btn btn-dark mt-5 w-full disabled:opacity-60">
        {status === 'submitting' ? 'Submitting…' : 'Apply as a founding café'}
        {status !== 'submitting' && <ArrowUpRight />}
      </button>
      {status === 'error' ? <p className="mt-3 text-sm text-[#9E2F0D]">{error}</p> : null}
      <p className="mt-3 text-center text-[0.7rem] text-bark/45">
        No monthly platform fee. You earn an agreed amount for every redeemed coffee.
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type = 'text',
  placeholder,
  required = true,
  minLength,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        className="input"
      />
    </div>
  );
}
