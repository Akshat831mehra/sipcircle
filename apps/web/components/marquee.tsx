export function Marquee({
  items,
  dark = true,
}: {
  items: string[];
  dark?: boolean;
}) {
  const row = [...items, ...items];
  return (
    <div
      className={`relative overflow-hidden border-y py-3.5 ${
        dark ? 'border-espresso bg-espresso text-paper' : 'border-bark/15 bg-sand/60 text-espresso'
      }`}
    >
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap" aria-hidden="true">
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-10 text-[0.7rem] font-semibold uppercase tracking-[0.2em]">
            {item}
            <span className="text-ember">✦</span>
          </span>
        ))}
      </div>
      <span className="sr-only">{items.join(', ')}</span>
    </div>
  );
}
