export default function HaloStitch({ className }) {
  return (
    <svg className={className} viewBox="0 0 120 80" aria-hidden="true" focusable="false" fill="none">
      <g stroke="currentColor" strokeLinecap="round">
        <ellipse cx="60" cy="41" rx="43" ry="13" transform="rotate(-14 60 41)"
          strokeWidth="1.7" strokeDasharray="2.7 2.15" />
        <path d="M20 44c9-9 29-17 51-19 13-1 24 0 29 3M22 52c8 4 20 3 35 1 19-3 34-10 43-16"
          strokeWidth="0.85" strokeDasharray="1.2 2.9" opacity="0.62" />
        <path d="M16 31v5m-2.5-2.5h5m82-15v6m-3-3h6M36 63v4m-2-2h4"
          strokeWidth="1.1" opacity="0.76" />
        <path d="M28 28h.1m67 23h.1M82 18h.1" strokeWidth="1.4" opacity="0.56" />
      </g>
    </svg>
  );
}
