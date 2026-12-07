'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { apiGet, apiPost, publicApiUrl } from '@/lib/api';
import {
  authRequest,
  clearSession,
  NOTIFICATION_EVENT,
  readSession,
  saveSession,
  type AuthResponse,
  type CafeForIntent,
  type CheckoutResponse,
  type MembershipView,
  type OtpRequestResponse,
  type RedemptionIntent,
  type Session,
} from '@/lib/account';
import { inr, monthDay, titleCase } from '@/lib/format';
import type { CafeListPayload } from '@/lib/types';

type Stage = 'loading' | 'signedout' | 'dashboard' | 'checkout';

export function AccountConsole({ initialCafeSlug = null }: { initialCafeSlug?: string | null }) {
  const deepLinkApplied = useRef<string | null>(null);
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [stage, setStage] = useState<Stage>('loading');
  const [membership, setMembership] = useState<MembershipView | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [otpStep, setOtpStep] = useState<'phone' | 'code'>('phone');
  const [devCode, setDevCode] = useState('');

  const [checkout, setCheckout] = useState<CheckoutResponse | null>(null);
  const [cafes, setCafes] = useState<CafeListPayload['items']>([]);
  const [cafeSlug, setCafeSlug] = useState('');
  const [cafeDetail, setCafeDetail] = useState<CafeForIntent | null>(null);
  const [menuItemId, setMenuItemId] = useState('');
  const [intent, setIntent] = useState<RedemptionIntent | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const loadMembership = useCallback(async () => {
    const result = await authRequest<MembershipView>('/memberships/me');
    if (result.ok) {
      setMembership(result.data);
      setStage('dashboard');
      return;
    }
    if (/sign in|session expired/i.test(result.message)) {
      clearSession();
      setSession(null);
      setMembership(null);
      setStage('signedout');
      return;
    }
    setError(result.message);
  }, []);

  useEffect(() => {
    const stored = readSession();
    setSession(stored);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (session) {
      setStage('loading');
      void loadMembership();
    } else {
      setStage('signedout');
    }
  }, [ready, session?.accessToken, loadMembership]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!membership?.subscription?.isActive && !initialCafeSlug) return;
    void apiGet<CafeListPayload>('/cafes?limit=50').then((data) => {
      if (data) setCafes(data.items);
    });
  }, [membership?.subscription?.isActive, initialCafeSlug]);

  useEffect(() => {
    if (!initialCafeSlug || deepLinkApplied.current === initialCafeSlug || cafes.length === 0) return;
    const match = cafes.find((cafe) => cafe.slug === initialCafeSlug);
    deepLinkApplied.current = initialCafeSlug;
    if (!match) {
      setNotice('That café is not in the current preview list. You can choose another one below.');
      return;
    }
    setCafeSlug(initialCafeSlug);
    void selectCafe(initialCafeSlug);
  }, [cafes, initialCafeSlug]);

  useEffect(() => {
    if (!intent) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((new Date(intent.expiresAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) setIntent(null);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [intent]);

  const eligibleItems = useMemo(
    () =>
      cafeDetail?.menu
        .flatMap((group) => group.items)
        .filter((item) => item.isMembershipEligible && item.isAvailable) ?? [],
    [cafeDetail],
  );

  async function requestOtp(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    const result = await apiPost<OtpRequestResponse>('/auth/otp/request', { phone });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setDevCode(result.data.devCode ?? '');
    setOtpStep('code');
    setNotice('OTP sent. Enter the 6-digit code below.');
  }

  async function verifyOtp(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const result = await apiPost<AuthResponse>('/auth/otp/verify', {
      phone,
      code,
      ...(name.trim() ? { name: name.trim() } : {}),
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    const next: Session = {
      accessToken: result.data.accessToken,
      refreshToken: result.data.refreshToken,
      user: result.data.user,
    };
    saveSession(next);
    setSession(next);
    setCode('');
    setNotice('You’re in. Welcome to the club.');
  }

  async function signOut() {
    const current = readSession();
    if (current?.refreshToken) {
      await fetch(`${publicApiUrl}/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: current.refreshToken }),
      }).catch(() => undefined);
    }
    clearSession();
    setSession(null);
    setMembership(null);
    setIntent(null);
    setCheckout(null);
    setStage('signedout');
    setNotice('Signed out.');
  }

  async function startCheckout(planId: string) {
    setBusy(true);
    setError('');
    const result = await authRequest<CheckoutResponse>('/memberships/subscribe', {
      method: 'POST',
      body: { planId, autoRenew: false },
      idempotencyKey: crypto.randomUUID(),
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setCheckout(result.data);
    setStage('checkout');
  }

  async function completePayment() {
    if (!checkout) return;
    setBusy(true);
    setError('');
    const result = await authRequest(`/payments/mock/${checkout.paymentId}/complete`, { method: 'POST' });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setCheckout(null);
    setNotice('Payment captured in preview mode. Your credits are ready.');
    await loadMembership();
    window.dispatchEvent(new Event(NOTIFICATION_EVENT));
  }

  async function toggleAutoRenew() {
    if (!membership?.subscription) return;
    setBusy(true);
    setError('');
    const result = await authRequest('/memberships/auto-renew', {
      method: 'PATCH',
      body: { enabled: !membership.subscription.autoRenew },
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    await loadMembership();
  }

  async function cancelMembership() {
    if (!window.confirm('Cancel at the end of your paid cycle? Your credits stay until then.')) return;
    setBusy(true);
    setError('');
    const result = await authRequest('/memberships/cancel', {
      method: 'POST',
      body: { reason: 'Cancelled from web account' },
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setNotice('Membership set to cancel at the end of the cycle.');
    await loadMembership();
  }

  async function selectCafe(slug: string) {
    setCafeSlug(slug);
    setCafeDetail(null);
    setMenuItemId('');
    setIntent(null);
    if (!slug) return;
    const result = await apiGet<CafeForIntent>(`/cafes/${slug}`);
    if (result) {
      setCafeDetail(result);
      const firstEligible = result.menu
        .flatMap((group) => group.items)
        .find((item) => item.isMembershipEligible && item.isAvailable);
      setMenuItemId(firstEligible?.id ?? '');
    } else {
      setError('Could not load that café’s menu.');
    }
  }

  async function createQr() {
    if (!cafeDetail || !menuItemId) return;
    setBusy(true);
    setError('');
    const result = await authRequest<RedemptionIntent>('/redemptions/intent', {
      method: 'POST',
      body: { cafeId: cafeDetail.id, menuItemId },
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setIntent(result.data);
    await loadMembership();
  }

  if (!ready || stage === 'loading') {
    return (
      <div className="wrap py-20">
        <div className="card mx-auto max-w-md p-10 text-center">
          <span className="eyebrow text-clay">SipCircle account</span>
          <p className="mt-4 text-sm text-bark/60">One moment…</p>
        </div>
      </div>
    );
  }

  if (stage === 'signedout') {
    return (
      <div className="wrap py-14 sm:py-20">
        <div className="mx-auto max-w-xl">
          <div className="text-center">
            <span className="eyebrow text-clay">Your coffee, organised</span>
            <h1 className="mt-4 font-display text-4xl tracking-[-0.04em] sm:text-5xl">Sign in to SipCircle.</h1>
            <p className="mt-4 text-sm leading-relaxed text-bark/60">
              Check your credits, buy a membership and generate a single-use QR for your next coffee.
            </p>
            {initialCafeSlug ? (
              <p className="mt-4 rounded-xl bg-cream/70 px-4 py-3 text-xs leading-relaxed text-bark/55">
                Sign in to use a credit at {cafeDetail?.name ?? 'this café'}. We’ll keep it selected for you.
              </p>
            ) : null}
          </div>

          <div className="card mt-10 p-7 sm:p-9">
            <form onSubmit={otpStep === 'phone' ? requestOtp : verifyOtp} className="space-y-5">
              <div>
                <label className="label" htmlFor="phone">Mobile number</label>
                <input
                  id="phone"
                  className="input"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  required
                  disabled={otpStep === 'code'}
                />
              </div>

              {otpStep === 'phone' ? (
                <div>
                  <label className="label" htmlFor="name">Name (new members)</label>
                  <input
                    id="name"
                    className="input"
                    autoComplete="name"
                    placeholder="Your name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
              ) : (
                <div>
                  <label className="label" htmlFor="code">6-digit OTP</label>
                  <input
                    id="code"
                    className="input text-center text-lg tracking-[0.5em]"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="000000"
                    maxLength={6}
                    value={code}
                    onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                    required
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setOtpStep('phone')}
                    className="mt-2 text-xs text-bark/55 underline underline-offset-4"
                  >
                    Use a different number
                  </button>
                </div>
              )}

              {error && <p className="rounded-xl bg-ember/10 px-4 py-3 text-sm text-ember">{error}</p>}
              {notice && <p className="text-sm text-bark/60">{notice}</p>}

              <button type="submit" className="btn btn-dark w-full" disabled={busy}>
                {busy ? 'One moment…' : otpStep === 'phone' ? 'Send OTP' : 'Verify & continue'}
              </button>
            </form>

            {devCode && (
              <p className="mt-5 rounded-xl bg-cream px-4 py-3 text-center text-xs text-bark/60">
                Preview OTP: <span className="font-semibold tracking-[0.2em] text-ink">{devCode}</span>
                <span className="mt-1 block">SMS delivery is not connected in this preview.</span>
              </p>
            )}

            <p className="mt-6 border-t border-bark/10 pt-5 text-xs leading-relaxed text-bark/45">
              This is a preview environment. Payments are simulated and no real money is charged.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const subscription = membership?.subscription ?? null;
  const plan = subscription?.plan ?? null;

  return (
    <div className="wrap py-12 sm:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-bark/10 pb-7">
        <div>
          <span className="eyebrow text-clay">SipCircle account</span>
          <h1 className="mt-2 font-display text-3xl tracking-[-0.04em] sm:text-4xl">
            Hello, {session?.user.name?.split(' ')[0] ?? 'coffee lover'}.
          </h1>
        </div>
        <button type="button" onClick={signOut} className="btn btn-outline !py-2.5 text-xs">
          Sign out
        </button>
      </div>

      {error && <p className="mt-6 rounded-xl bg-ember/10 px-4 py-3 text-sm text-ember">{error}</p>}
      {notice && <p className="mt-6 text-sm text-bark/60">{notice}</p>}

      {initialCafeSlug ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ember/15 bg-ember/5 px-4 py-3 text-sm text-bark/65">
          <p>
            {cafeDetail
              ? `Ready to use a credit at ${cafeDetail.name}.`
              : 'We’re getting that café ready for you.'}
            {subscription ? ' Your café and drink are preselected below.' : ' Choose a membership first, then your QR will be ready here.'}
          </p>
          {!subscription ? (
            <Link href="/memberships" className="text-xs font-medium text-clay underline underline-offset-4">
              See memberships
            </Link>
          ) : null}
        </div>
      ) : null}

      {stage === 'checkout' && checkout ? (
        <section className="mx-auto mt-10 max-w-xl">
          <div className="card p-8">
            <span className="eyebrow text-clay">Preview checkout</span>
            <h2 className="mt-4 font-display text-3xl tracking-[-0.04em]">Confirm your membership.</h2>
            <dl className="mt-7 space-y-3 border-y border-bark/10 py-6 text-sm">
              <div className="flex justify-between">
                <dt className="text-bark/55">Amount</dt>
                <dd className="font-semibold text-ink">{inr(checkout.amountPaise)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-bark/55">Credits</dt>
                <dd className="font-semibold text-ink">{checkout.credits}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-bark/55">Validity</dt>
                <dd className="font-semibold text-ink">{checkout.validityDays} days</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-bark/55">Payment mode</dt>
                <dd className="font-semibold text-ink">{titleCase(checkout.checkout?.provider ?? 'mock')}</dd>
              </div>
            </dl>
            <p className="mt-5 text-xs leading-relaxed text-bark/50">
              No real payment is taken. This preview simulates a successful payment and activates credits through the
              same idempotent API path used by the webhook.
            </p>
            <button type="button" onClick={completePayment} className="btn btn-dark mt-7 w-full" disabled={busy}>
              {busy ? 'Activating…' : `Pay ${inr(checkout.amountPaise)} in preview`}
            </button>
            <button
              type="button"
              onClick={() => {
                setCheckout(null);
                setStage('dashboard');
              }}
              className="mt-3 w-full text-xs text-bark/55 underline underline-offset-4"
            >
              Back to account
            </button>
          </div>
        </section>
      ) : (
        <>
          <section className="mt-10 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="card relative overflow-hidden p-7 sm:p-9">
              <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border-[28px] border-cream" />
              <span className="eyebrow text-clay">Your membership</span>
              <div className="mt-5 flex items-end gap-3">
                <span className="font-display text-6xl leading-none tracking-[-0.06em] text-ink">
                  {membership?.wallet.available ?? 0}
                </span>
                <span className="pb-1 text-sm text-bark/55">coffee credits left</span>
              </div>
              {subscription && plan ? (
                <>
                  <p className="mt-4 text-sm text-bark/60">
                    {plan.name} · {subscription.daysLeft} days left · {inr(plan.pricePaise)} / {plan.credits} credits
                  </p>
                  <div className="mt-5 h-2 overflow-hidden rounded-full bg-cream">
                    <div
                      className="h-full rounded-full bg-ember transition-all"
                      style={{ width: `${subscription.percentRemaining}%` }}
                    />
                  </div>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <button type="button" onClick={toggleAutoRenew} className="btn btn-outline !py-2.5 text-xs" disabled={busy}>
                      Auto-renew {subscription.autoRenew ? 'on' : 'off'}
                    </button>
                    {!subscription.cancelAtPeriodEnd && (
                      <button type="button" onClick={cancelMembership} className="btn btn-outline !py-2.5 text-xs" disabled={busy}>
                        Cancel at cycle end
                      </button>
                    )}
                  </div>
                  {subscription.cancelAtPeriodEnd && (
                    <p className="mt-3 text-xs text-ember">Cancellation scheduled for {monthDay(subscription.endsAt ?? new Date())}.</p>
                  )}
                </>
              ) : (
                <p className="mt-4 text-sm leading-relaxed text-bark/60">
                  No active membership yet. Choose a plan below to load credits — preview payments only.
                </p>
              )}
            </div>

            <div className="card p-7 sm:p-9">
              <span className="eyebrow text-clay">Wallet</span>
              <dl className="mt-5 grid grid-cols-2 gap-5 text-sm">
                <div>
                  <dt className="text-bark/50">Granted</dt>
                  <dd className="mt-1 font-display text-2xl text-ink">{membership?.wallet.granted ?? 0}</dd>
                </div>
                <div>
                  <dt className="text-bark/50">Used</dt>
                  <dd className="mt-1 font-display text-2xl text-ink">{membership?.wallet.used ?? 0}</dd>
                </div>
                <div>
                  <dt className="text-bark/50">Expired</dt>
                  <dd className="mt-1 font-display text-2xl text-ink">{membership?.wallet.expired ?? 0}</dd>
                </div>
                <div>
                  <dt className="text-bark/50">Redemptions</dt>
                  <dd className="mt-1 font-display text-2xl text-ink">{membership?.wallet.totalRedemptions ?? 0}</dd>
                </div>
              </dl>
            </div>
          </section>

          {!subscription && (
            <section className="mt-14">
              <span className="eyebrow text-clay">Pick your plan</span>
              <h2 className="mt-3 font-display text-3xl tracking-[-0.04em]">Memberships.</h2>
              <div className="mt-7 grid gap-5 md:grid-cols-3">
                {(membership?.plans ?? []).map((item) => (
                  <div key={item.id} className="card flex flex-col p-6">
                    <p className="font-display text-xl text-ink">{item.name}</p>
                    <p className="mt-2 text-sm text-bark/55">{item.tagline}</p>
                    <p className="mt-5 font-display text-3xl tracking-[-0.04em] text-ink">
                      {inr(item.pricePaise)}
                      <span className="ml-2 font-sans text-xs font-normal text-bark/50">/ {item.credits} credits</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => startCheckout(item.id)}
                      className="btn btn-dark mt-auto w-full !py-2.5 text-xs"
                      disabled={busy}
                    >
                      Choose {item.name}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {subscription && (
            <section className="mt-14">
              <span className="eyebrow text-clay">Ready for a coffee?</span>
              <h2 className="mt-3 font-display text-3xl tracking-[-0.04em]">Create your redemption QR.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-bark/60">
                Pick a café and a membership-eligible drink. The code is single-use and expires in under two minutes.
                Credits are deducted only when café staff confirm it.
              </p>

              <div className="mt-7 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                <div className="card p-7">
                  <div>
                    <label className="label" htmlFor="cafe">Café</label>
                    <select
                      id="cafe"
                      className="input"
                      value={cafeSlug}
                      onChange={(event) => void selectCafe(event.target.value)}
                    >
                      <option value="">Choose a café</option>
                      {cafes.map((cafe) => (
                        <option key={cafe.id} value={cafe.slug}>
                          {cafe.name} · {cafe.locality}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-5">
                    <label className="label" htmlFor="drink">Membership drink</label>
                    <select
                      id="drink"
                      className="input"
                      value={menuItemId}
                      onChange={(event) => setMenuItemId(event.target.value)}
                      disabled={!cafeDetail || eligibleItems.length === 0}
                    >
                      <option value="">{cafeDetail ? 'Choose a drink' : 'Select a café first'}</option>
                      {eligibleItems.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} · {inr(item.pricePaise)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={createQr}
                    className="btn btn-ember mt-6 w-full"
                    disabled={!cafeDetail || !menuItemId || busy || subscription.creditsRemaining < 1}
                  >
                    {busy ? 'Creating…' : 'Show my QR'}
                  </button>
                  {subscription.creditsRemaining < 1 && (
                    <p className="mt-3 text-xs text-ember">No credits left. Renew when your current cycle ends.</p>
                  )}
                </div>

                <div className="card flex min-h-[300px] items-center justify-center p-7">
                  {intent ? (
                    <div className="text-center">
                      <div className="mx-auto inline-flex rounded-2xl bg-white p-4 shadow-sm">
                        <QRCodeSVG value={intent.qrPayload} size={180} level="M" includeMargin={false} />
                      </div>
                      <p className="mt-5 font-display text-3xl tracking-[0.1em] text-ink">{intent.shortCode}</p>
                      <p className="mt-2 text-sm text-bark/60">
                        {intent.cafe.name} · {intent.item.name}
                      </p>
                      <p className="mt-1 text-xs text-bark/50">
                        {secondsLeft > 0 ? `Expires in ${secondsLeft}s` : 'Expired — create a new code'}
                      </p>
                      <p className="mx-auto mt-4 max-w-xs text-xs leading-relaxed text-bark/45">
                        {intent.instructions}
                      </p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-dashed border-bark/25 text-3xl text-bark/25">
                        QR
                      </div>
                      <p className="mt-4 text-sm text-bark/50">Your live code will appear here.</p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          <section className="mt-14 grid gap-6 lg:grid-cols-2">
            <div className="card p-7">
              <span className="eyebrow text-clay">Recent activity</span>
              <div className="mt-5 space-y-3">
                {(membership?.transactions ?? []).length === 0 && (
                  <p className="text-sm text-bark/50">No credit activity yet.</p>
                )}
                {(membership?.transactions ?? []).slice(0, 8).map((txn) => (
                  <div key={txn.id} className="flex items-center justify-between border-b border-bark/8 pb-3 text-sm last:border-0">
                    <div>
                      <p className="font-medium text-ink">{titleCase(txn.type)}</p>
                      <p className="text-xs text-bark/45">{monthDay(txn.createdAt)}</p>
                    </div>
                    <span className={txn.credits > 0 ? 'text-ember' : 'text-bark/60'}>
                      {txn.credits > 0 ? '+' : ''}
                      {txn.credits}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-7">
              <span className="eyebrow text-clay">Redemptions</span>
              <div className="mt-5 space-y-3">
                {(membership?.redemptions ?? []).length === 0 && (
                  <p className="text-sm text-bark/50">No coffees redeemed yet.</p>
                )}
                {(membership?.redemptions ?? []).slice(0, 8).map((redemption) => (
                  <div key={redemption.id} className="flex items-center justify-between border-b border-bark/8 pb-3 text-sm last:border-0">
                    <div>
                      <p className="font-medium text-ink">{redemption.cafe.name}</p>
                      <p className="text-xs text-bark/45">
                        {redemption.menuItem.name} · {monthDay(redemption.redeemedAt)}
                      </p>
                    </div>
                    <Link href={`/cafes/${redemption.cafe.slug}`} className="text-xs text-clay underline underline-offset-4">
                      View café
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {(membership?.payments ?? []).length > 0 && (
            <section className="card mt-6 p-7">
              <span className="eyebrow text-clay">Payments</span>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-[0.7rem] uppercase tracking-[0.12em] text-bark/45">
                    <tr>
                      <th className="pb-3">Plan</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-bark/8">
                    {(membership?.payments ?? []).slice(0, 8).map((payment) => (
                      <tr key={payment.id}>
                        <td className="py-3 text-ink">{payment.plan?.name ?? 'Membership'}</td>
                        <td className="py-3">{inr(payment.amountPaise)}</td>
                        <td className="py-3">{titleCase(payment.status)}</td>
                        <td className="py-3 text-bark/55">{monthDay(payment.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <p className="mt-10 text-center text-xs text-bark/40">
            Preview environment — payments are simulated and café data is fictional demo content.
          </p>
        </>
      )}
    </div>
  );
}
