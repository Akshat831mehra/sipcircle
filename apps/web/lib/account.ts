'use client';

import { publicApiUrl } from './api';
import type { MenuItem, Plan } from './types';

export type SessionUser = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  roles: string[];
};

export type Session = {
  accessToken: string;
  refreshToken: string;
  user: SessionUser;
};

export type ApiResult<T> = { ok: true; data: T } | { ok: false; message: string };

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: SessionUser;
};

export type OtpRequestResponse = {
  message: string;
  phone: string;
  expiresInSeconds: number;
  devCode?: string;
};

export type MembershipView = {
  subscription: {
    id: string;
    status: string;
    creditsGranted: number;
    creditsRemaining: number;
    daysLeft: number;
    percentRemaining: number;
    isActive: boolean;
    autoRenew: boolean;
    cancelAtPeriodEnd: boolean;
    startsAt: string | null;
    endsAt: string | null;
    plan: Plan;
  } | null;
  wallet: {
    available: number;
    granted: number;
    used: number;
    expired: number;
    totalRedemptions: number;
  };
  transactions: {
    id: string;
    type: string;
    credits: number;
    balanceAfter: number;
    note: string | null;
    createdAt: string;
  }[];
  redemptions: {
    id: string;
    publicId: string;
    status: string;
    redeemedAt: string;
    cafe: { name: string; slug: string; locality: string };
    menuItem: { name: string };
  }[];
  payments: {
    id: string;
    amountPaise: number;
    status: string;
    provider: string;
    createdAt: string;
    plan: { name: string } | null;
  }[];
  plans: Plan[];
};

export type CheckoutResponse = {
  subscriptionId: string;
  paymentId: string;
  amountPaise: number;
  credits: number;
  validityDays: number;
  autoRenew: boolean;
  message: string;
  checkout?: {
    provider: string;
    orderId: string;
    amountPaise: number;
    currency: string;
  };
};

export type CafeForIntent = {
  id: string;
  slug: string;
  name: string;
  locality: string;
  menu: { category: string; items: MenuItem[] }[];
};

export type RedemptionIntent = {
  token: string;
  qrPayload: string;
  shortCode: string;
  expiresAt: string;
  ttlSeconds: number;
  creditsRemaining: number;
  cafe: { id: string; name: string; slug: string; locality: string };
  item: { id: string; name: string; category: string; pricePaise: number; upgradePaise: number };
  instructions: string;
};

const STORAGE_KEY = 'sipcircle.session.v1';
export const SESSION_EVENT = 'sipcircle:session';
export const NOTIFICATION_EVENT = 'sipcircle:notifications';

function announceSessionChange(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SESSION_EVENT));
}

// Local preview only. A production web app should keep sessions in httpOnly cookies.
export function readSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  announceSessionChange();
}

export function clearSession(): void {
  window.localStorage.removeItem(STORAGE_KEY);
  announceSessionChange();
}

function errorMessage(json: unknown): string {
  const error = (json as { error?: { message?: string | string[] } } | null)?.error?.message;
  if (Array.isArray(error)) return error[0] ?? 'Something went wrong.';
  if (typeof error === 'string') return error;
  return 'Something went wrong. Please try again.';
}

async function parseResponse<T>(res: Response): Promise<ApiResult<T>> {
  const json = await res.json().catch(() => null);
  if (!res.ok) return { ok: false, message: errorMessage(json) };
  return { ok: true, data: json as T };
}

async function refreshSession(session: Session): Promise<Session | null> {
  try {
    const res = await fetch(`${publicApiUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refreshToken: session.refreshToken }),
    });
    const parsed = await parseResponse<AuthResponse>(res);
    if (!parsed.ok) {
      clearSession();
      return null;
    }
    const next: Session = {
      accessToken: parsed.data.accessToken,
      refreshToken: parsed.data.refreshToken,
      user: parsed.data.user,
    };
    saveSession(next);
    return next;
  } catch {
    clearSession();
    return null;
  }
}

export async function authRequest<T>(
  path: string,
  options: { method?: string; body?: unknown; idempotencyKey?: string } = {},
  allowRefresh = true,
): Promise<ApiResult<T>> {
  const session = readSession();
  if (!session) return { ok: false, message: 'Please sign in first.' };

  const headers: Record<string, string> = {
    Accept: 'application/json',
    Authorization: `Bearer ${session.accessToken}`,
  };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.idempotencyKey) headers['idempotency-key'] = options.idempotencyKey;

  let res: Response;
  try {
    res = await fetch(`${publicApiUrl}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    return { ok: false, message: 'Could not reach SipCircle. Check your connection and try again.' };
  }

  if (res.status === 401 && allowRefresh && session.refreshToken) {
    const next = await refreshSession(session);
    if (!next) return { ok: false, message: 'Session expired. Please sign in again.' };
    return authRequest<T>(path, options, false);
  }

  return parseResponse<T>(res);
}
