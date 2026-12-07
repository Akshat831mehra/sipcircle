'use client';

import { useState } from 'react';
import { publicApiUrl } from '@/lib/api';
import { ArrowUpRight } from './coffee-art';

export function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string>();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('submitting');
    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get('name') ?? ''),
      email: String(form.get('email') ?? ''),
      phone: String(form.get('phone') ?? '') || undefined,
      subject: String(form.get('subject') ?? ''),
      message: String(form.get('message') ?? ''),
    };
    try {
      const res = await fetch(`${publicApiUrl}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const m = json?.error?.message;
        setMessage(Array.isArray(m) ? m[0] : m ?? 'Could not send your message.');
        setStatus('error');
        return;
      }
      setMessage(json?.message);
      setStatus('success');
    } catch {
      setMessage('Could not reach SipCircle. Try again in a moment.');
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="card p-8">
        <span className="eyebrow text-ember">Message sent</span>
        <h3 className="mt-4 font-display text-3xl">We’ve got it.</h3>
        <p className="mt-3 text-sm leading-relaxed text-bark/65">{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="label">Name</label>
          <input id="contact-name" name="name" required minLength={2} className="input" placeholder="Your name" />
        </div>
        <div>
          <label htmlFor="contact-email" className="label">Email</label>
          <input id="contact-email" name="email" type="email" required className="input" placeholder="you@example.com" />
        </div>
        <div>
          <label htmlFor="contact-phone" className="label">Phone (optional)</label>
          <input id="contact-phone" name="phone" type="tel" className="input" placeholder="+91 98765 43210" />
        </div>
        <div>
          <label htmlFor="contact-subject" className="label">I’m writing about</label>
          <select id="contact-subject" name="subject" className="input">
            <option>Membership question</option>
            <option>Café partnership</option>
            <option>Press & collaborations</option>
            <option>Something else</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="label">Message</label>
          <textarea id="contact-message" name="message" required minLength={10} rows={5} className="input resize-none" placeholder="Tell us what’s on your mind." />
        </div>
      </div>
      <button type="submit" disabled={status === 'submitting'} className="btn btn-dark mt-5 w-full sm:w-auto disabled:opacity-60">
        {status === 'submitting' ? 'Sending…' : 'Send message'}
        {status !== 'submitting' && <ArrowUpRight />}
      </button>
      {status === 'error' ? <p className="mt-3 text-sm text-[#9E2F0D]">{message}</p> : null}
    </form>
  );
}
