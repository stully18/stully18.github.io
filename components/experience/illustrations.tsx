import type { InternshipCardId } from "@/lib/content";

// One shared style: 2px muted lines, surface fills, amber only on the part that matters.
const line = "stroke-muted";
const amber = "stroke-accent";
const box = "fill-surface-2 stroke-muted";
const hot = "fill-accent/15 stroke-accent";

function Cylinder({ x, y, className = box }: { x: number; y: number; className?: string }) {
  return (
    <g className={className}>
      <path d={`M${x} ${y}v34c0 4 8 7 18 7s18-3 18-7V${y}`} />
      <ellipse cx={x + 18} cy={y} rx="18" ry="7" />
      <path d={`M${x} ${y + 17}c0 4 8 7 18 7s18-3 18-7`} fill="none" />
    </g>
  );
}

const art: Record<InternshipCardId, React.ReactNode> = {
  // Old system moving to a new one.
  migration: (
    <>
      <g className={box} strokeDasharray="5 4">
        <rect x="18" y="30" width="54" height="18" rx="3" />
        <rect x="18" y="52" width="54" height="18" rx="3" />
        <rect x="18" y="74" width="54" height="18" rx="3" />
      </g>
      <path className={amber} d="M82 61h34M108 52l10 9-10 9" />
      <rect className={hot} x="128" y="30" width="56" height="62" rx="10" />
      <path className={amber} d="M145 52l-8 9 8 9M167 52l8 9-8 9M161 49l-10 24" />
    </>
  ),
  // Two systems sharing one memory block.
  sync: (
    <>
      <rect className={box} x="10" y="36" width="42" height="50" rx="6" />
      <rect className={box} x="148" y="36" width="42" height="50" rx="6" />
      <path className={line} d="M20 49h22M20 61h14M20 73h18M158 49h22M158 61h14M158 73h18" />
      <rect className={hot} x="82" y="25" width="36" height="72" rx="4" />
      <path className={amber} d="M82 43h36M82 61h36M82 79h36" />
      <path className={line} d="M56 61h22M62 55l-6 6 6 6M72 55l6 6-6 6M122 61h22M128 55l-6 6 6 6M138 55l6 6-6 6" />
    </>
  ),
  // Queries answered by a cache before they reach the database.
  caching: (
    <>
      <g className="fill-text stroke-none">
        <circle cx="16" cy="34" r="4" />
        <circle cx="16" cy="61" r="4" />
        <circle cx="16" cy="88" r="4" />
      </g>
      <path className={line} d="M26 34l48 15M26 61h48M26 88l48-15" />
      <rect className={hot} x="78" y="33" width="32" height="56" rx="6" />
      <path className={amber} d="M98 45L87 63h14L90 77" />
      <path className={line} d="M116 61h28" strokeDasharray="3 5" />
      <Cylinder x={150} y={42} />
    </>
  ),
  // Charts on a dashboard.
  dashboards: (
    <>
      <rect className={box} x="18" y="16" width="164" height="90" rx="8" />
      <path className={line} d="M18 34h164M104 34v72" />
      <circle className="fill-accent stroke-none" cx="30" cy="25" r="3" />
      <path className={line} d="M40 25h30" />
      <g className="fill-muted/40 stroke-none">
        <rect x="32" y="72" width="11" height="24" rx="2" />
        <rect x="49" y="60" width="11" height="36" rx="2" />
        <rect x="66" y="66" width="11" height="30" rx="2" />
      </g>
      <rect className="fill-accent stroke-none" x="83" y="48" width="11" height="48" rx="2" />
      <path className={amber} d="M116 86l14-16 13 7 14-24 13 8" />
      <path className={line} d="M116 96h54" />
    </>
  ),
  // One stream branching to four stations.
  pipeline: (
    <>
      <path className={amber} d="M10 61h50M74 61c34 0 26-45 72-45M74 61c34 0 26-15 72-15M74 61c34 0 26 15 72 15M74 61c34 0 26 45 72 45" />
      <circle className={hot} cx="66" cy="61" r="10" />
      <g className="fill-accent stroke-none">
        <circle cx="22" cy="61" r="4" />
        <circle cx="42" cy="61" r="4" />
      </g>
      <g className={box}>
        <rect x="148" y="6" width="34" height="20" rx="4" />
        <rect x="148" y="36" width="34" height="20" rx="4" />
        <rect x="148" y="66" width="34" height="20" rx="4" />
        <rect x="148" y="96" width="34" height="20" rx="4" />
      </g>
    </>
  ),
  // Decision trees voting on one answer.
  model: (
    <>
      {[36, 100, 164].map((x) => (
        <g key={x}>
          <path className={line} d={`M${x} 14l-14 22M${x} 14l14 22M${x - 14} 36l-9 20M${x - 14} 36l9 20`} />
          <g className={box}>
            <circle cx={x} cy="14" r="6" />
            <circle cx={x - 14} cy="36" r="6" />
            <circle cx={x - 23} cy="58" r="5" />
          </g>
          <g className="fill-accent stroke-none">
            <circle cx={x + 14} cy="36" r="6" />
            <circle cx={x - 5} cy="58" r="5" />
          </g>
        </g>
      ))}
      <path className={amber} d="M36 68l50 27M100 68v18M164 68l-50 27" strokeDasharray="3 5" />
      <circle className={hot} cx="100" cy="102" r="14" />
      <path className={amber} d="M93 102l5 5 9-10" />
    </>
  ),
  // Linked tables.
  schemas: (
    <>
      <path className={amber} d="M70 36h16c12 0 4 40 22 40h12M70 52h8c8 0 8-28 22-28h30" />
      {[
        { x: 14, y: 20, w: 56 },
        { x: 130, y: 8, w: 56 },
        { x: 120, y: 60, w: 56 },
      ].map((t) => (
        <g key={`${t.x}-${t.y}`}>
          <rect className={box} x={t.x} y={t.y} width={t.w} height="52" rx="5" />
          <path className="fill-accent/15 stroke-muted" d={`M${t.x} ${t.y + 14}v-9a5 5 0 015-5h${t.w - 10}a5 5 0 015 5v9z`} />
          <path className={line} d={`M${t.x + 10} ${t.y + 27}h${t.w - 24}M${t.x + 10} ${t.y + 40}h${t.w - 30}`} />
        </g>
      ))}
      <g className="fill-accent stroke-none">
        <circle cx="70" cy="36" r="4" />
        <circle cx="70" cy="52" r="4" />
        <circle cx="120" cy="76" r="4" />
        <circle cx="130" cy="24" r="4" />
      </g>
    </>
  ),
};

export function Illustration({ id, className }: { id: InternshipCardId; className?: string }) {
  return (
    <svg
      viewBox="0 0 200 122"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {art[id]}
    </svg>
  );
}
