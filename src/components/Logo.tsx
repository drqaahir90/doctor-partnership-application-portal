export function Logo({ size = 40 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden
      >
        <defs>
          <linearGradient id="phc-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a84c2" />
            <stop offset="100%" stopColor="#1bbab0" />
          </linearGradient>
        </defs>
        <path
          d="M32 60s-22-12.3-22-30a14 14 0 0 1 22-11.6A14 14 0 0 1 54 30c0 17.7-22 30-22 30Z"
          fill="url(#phc-g)"
        />
        <path
          d="M28 22h8v8h8v8h-8v8h-8v-8h-8v-8h8z"
          fill="#fff"
        />
      </svg>
      <div className="leading-tight">
        <div className="font-extrabold text-navy text-[15px] sm:text-base tracking-wide">
          PRIME
        </div>
        <div className="text-turquoise text-[10px] sm:text-xs font-semibold tracking-[0.18em]">
          HEALTH CONSULT
        </div>
      </div>
    </div>
  );
}
