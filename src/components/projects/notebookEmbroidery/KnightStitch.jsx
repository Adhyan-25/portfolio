export default function KnightStitch() {
  return (
    <svg viewBox="0 0 120 80" aria-hidden="true" focusable="false">
      {/* Scale and position the traced detail from the original hero, not a stand-in. */}
      <g transform="translate(22 9) scale(.35) translate(-78 -275)">
        <path
          fill="currentColor"
          fillOpacity=".1"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M89 438v-13l4-12 12-9 14-10 11-11 8-12 8-12 7-15 9-16 9-9 9-5 17-3v-10l4-11 7-7 8-4h9l6 4 6 8 3 10v17l8 5 7 7 4 8 3 11 4 8v10l7 6 5 8 3 12 8 6 6 7 10 2v12l-10 9-12 5-20 2-30-1-29 6-14 3-24 9-26 1-24 3-15 1Z"
        />
        <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M197 310l10 2 9 5 10 2 14-2m-42-17 5-10 8-5 10-1 7 3" />
          <path d="M235 325l15 3 8 11 3 15 3 11m-16-22 1 22-3 13 4 13 10 9h10l8 5" />
          <path d="M173 324l13-4 16 2 13 4 22-1m-56 3 15 6 13 2 19-6-12 11-12 5-10 9-14 13-16 13-19 10-18 8-23 5m130-76-13 20-15 20-19 21-19 16-21 11-22 10-17 8m135-100-8 23-7 24-9 17-11 12-18 12-16 6-13 7" />
          <path d="M84 453l4-18 4-20 5-24 6-26 6-22 5-21m-15-3 28 7m-17-8 6-14m-3-1 6 2" />
        </g>
        <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeDasharray="5 5">
          <path d="M179 341l-8 16-15 15-15 12-21 12m99-52-20 21-16 18-16 12-19 12-19 10m89-39-8 16-11 14-14 12m-91 32 33-2 30-2m71-8 27-4 32 1 17-3" />
        </g>
      </g>
    </svg>
  )
}
