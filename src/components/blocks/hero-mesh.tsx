export function HeroMesh() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[440px] overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="h-full w-full transform-gpu opacity-75 dark:opacity-30"
        viewBox="0 0 1440 440"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="stripe-mesh-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="56" />
          </filter>
          <linearGradient id="stripe-mesh-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="68%" stopColor="white" stopOpacity="0.88" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="stripe-mesh-mask">
            <rect width="1440" height="440" fill="url(#stripe-mesh-fade)" />
          </mask>
        </defs>

        <g mask="url(#stripe-mesh-mask)" filter="url(#stripe-mesh-blur)">
          <ellipse cx="180" cy="70" rx="380" ry="180" fill="#f5e9d4" fillOpacity="0.95" />
          <ellipse cx="480" cy="40" rx="340" ry="165" fill="#ea2261" fillOpacity="0.34" />
          <ellipse cx="780" cy="95" rx="360" ry="175" fill="#f96bee" fillOpacity="0.32" />
          <ellipse cx="1090" cy="50" rx="380" ry="185" fill="#533afd" fillOpacity="0.42" />
          <ellipse cx="1320" cy="145" rx="320" ry="150" fill="#9b6829" fillOpacity="0.24" />
        </g>
      </svg>
    </div>
  )
}
