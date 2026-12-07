import { Bean } from './coffee-art';
import { LogoMark } from './logo';

export function MemberCard({ className = '', credits = 7, plan = 'Explorer' }: { className?: string; credits?: number; plan?: string }) {
  return (
    <div
      className={`relative w-[280px] overflow-hidden rounded-[1.4rem] border border-espresso/10 bg-paper p-5 shadow-[0_28px_60px_-24px_rgba(34,21,16,0.55)] sm:w-[320px] ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 grain opacity-40" />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-bark/55">SipCircle member</p>
          <p className="mt-1 font-display text-2xl leading-none tracking-tight">{plan}</p>
        </div>
        <LogoMark className="h-8 w-8" />
      </div>

      <div className="relative mt-7 flex items-end justify-between">
        <div>
          <p className="text-[0.62rem] font-medium uppercase tracking-[0.16em] text-bark/50">Credits left</p>
          <p className="font-display text-[2.6rem] leading-none tracking-tight">
            {String(credits).padStart(2, '0')}
            <span className="text-lg text-bark/40"> / 10</span>
          </p>
        </div>
        <Bean className="h-11 w-8 text-caramel/80" />
      </div>

      <div className="relative mt-5 flex items-center justify-between border-t border-dashed border-bark/15 pt-4">
        <div>
          <p className="text-[0.58rem] uppercase tracking-[0.18em] text-bark/45">Valid in Jaipur</p>
          <p className="mt-0.5 text-xs font-semibold">Until 21 Dec 2026</p>
        </div>
        <div className="flex gap-[3px]" aria-hidden="true">
          {[3, 6, 2, 5, 4, 7, 2, 4, 6, 3].map((w, i) => (
            <span key={i} className="block h-7 rounded-full bg-espresso/80" style={{ width: w }} />
          ))}
        </div>
      </div>
    </div>
  );
}
