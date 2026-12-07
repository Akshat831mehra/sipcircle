'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { authRequest, NOTIFICATION_EVENT, readSession, SESSION_EVENT } from '@/lib/account';
import { monthDay } from '@/lib/format';

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
};

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-[1.05rem] w-[1.05rem]">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" strokeLinejoin="round" />
      <path d="M10 21h4" strokeLinecap="round" />
    </svg>
  );
}

export function NotificationBell() {
  const [signedIn, setSignedIn] = useState(false);
  const [sessionKey, setSessionKey] = useState('');
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => {
      const current = readSession();
      setSignedIn(Boolean(current));
      setSessionKey(current?.accessToken ?? '');
      if (!current) {
        setOpen(false);
        setUnread(0);
        setItems([]);
        setMessage('');
      }
    };
    sync();
    window.addEventListener(SESSION_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SESSION_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const loadUnread = useCallback(async () => {
    const result = await authRequest<{ count: number }>('/notifications/unread-count');
    setUnread(result.ok ? Math.min(Math.max(result.data.count, 0), 99) : 0);
  }, []);

  const loadItems = useCallback(async () => {
    const result = await authRequest<NotificationItem[]>('/notifications');
    if (result.ok) {
      setItems(result.data);
      setMessage('');
    } else {
      setItems([]);
      setMessage(result.message);
    }
  }, []);

  useEffect(() => {
    if (!sessionKey) return;
    void loadUnread();
  }, [sessionKey, loadUnread]);

  useEffect(() => {
    if (!sessionKey) return;
    const refresh = () => {
      void loadUnread();
      if (open) void loadItems();
    };
    window.addEventListener(NOTIFICATION_EVENT, refresh);
    return () => window.removeEventListener(NOTIFICATION_EVENT, refresh);
  }, [sessionKey, open, loadUnread, loadItems]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!signedIn) return null;

  function togglePanel() {
    const next = !open;
    setOpen(next);
    if (next) void loadItems();
  }

  async function markAllRead() {
    setBusy(true);
    const result = await authRequest<{ success: boolean }>('/notifications/read-all', { method: 'POST' });
    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setUnread(0);
    const now = new Date().toISOString();
    setItems((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? now })));
    window.dispatchEvent(new Event(NOTIFICATION_EVENT));
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={togglePanel}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={open}
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-bark/15 text-bark/70 transition-colors hover:border-bark/30 hover:text-ink"
      >
        <BellIcon />
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-[1.05rem] min-w-[1.05rem] items-center justify-center rounded-full bg-ember px-1 text-[0.58rem] font-semibold leading-none text-paper">
            {unread > 9 ? '9+' : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-full z-[60] mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-bark/10 bg-paper p-4 shadow-xl">
          <div className="flex items-center justify-between gap-3 border-b border-bark/10 pb-3">
            <div>
              <p className="font-display text-lg leading-none text-ink">Notifications</p>
              <p className="mt-1 text-[0.68rem] text-bark/45">{unread > 0 ? `${unread} unread` : 'All caught up'}</p>
            </div>
            {unread > 0 ? (
              <button
                type="button"
                onClick={() => void markAllRead()}
                disabled={busy}
                className="text-[0.7rem] font-medium text-clay underline underline-offset-4 disabled:opacity-50"
              >
                {busy ? 'Updating…' : 'Mark all read'}
              </button>
            ) : null}
          </div>

          <div className="mt-2 max-h-72 overflow-y-auto">
            {message ? <p className="py-3 text-xs text-bark/50">{message}</p> : null}
            {!message && items.length === 0 ? (
              <p className="py-3 text-xs text-bark/50">Nothing here yet. Membership updates will show up here.</p>
            ) : null}
            {items.map((item) => (
              <div key={item.id} className="border-b border-bark/8 py-3 last:border-0">
                <div className="flex items-start justify-between gap-3">
                  <p className={`text-[0.82rem] ${item.readAt ? 'font-medium text-bark/70' : 'font-semibold text-ink'}`}>
                    {item.title}
                  </p>
                  {!item.readAt ? <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" /> : null}
                </div>
                <p className="mt-1 text-[0.75rem] leading-relaxed text-bark/55">{item.body}</p>
                <p className="mt-1 text-[0.65rem] text-bark/35">{monthDay(item.createdAt)}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
