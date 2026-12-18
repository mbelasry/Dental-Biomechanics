export interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  showSubtitle?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = 'light',
  size = 'sm',
  showSubtitle = false,
  className = '',
}: BrandLogoProps) {
  const isDark = variant === 'dark';
  const markSize = size === 'md' ? 30 : 24;
  const wordmarkClass =
    size === 'md'
      ? 'text-[19px] leading-[22px]'
      : 'text-[14px] sm:text-[16px] leading-none';

  const inkColor = isDark ? 'text-warm-porcelain' : 'text-deep-graphite';
  const subtitleColor = isDark ? 'text-muted-sage' : 'text-obsidian-muted';

  return (
    <span className={`inline-flex items-center gap-2 shrink-0 ${className}`}>
      {/* Orbital Arch & Kinematic Axis — bespoke DentaMotion architectural emblem */}
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={`shrink-0 ${inkColor}`}
      >
        {/* Subtle vertical anatomical reference axis */}
        <line
          x1="15.5"
          y1="4.5"
          x2="15.5"
          y2="27.5"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.24"
          strokeLinecap="round"
        />
        {/* Parabolic D-arch silhouette combining letter D and dental arch geometry */}
        <path
          d="M9.5 7.5H15.2C20.9 7.5 23.8 11.1 23.8 16C23.8 20.9 20.9 24.5 15.2 24.5H9.5C8.95 24.5 8.5 24.05 8.5 23.5V8.5C8.5 7.95 8.95 7.5 9.5 7.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Inner arch tension contour echoing enamel/crown plane */}
        <path
          d="M12.2 11.4H15.1C18.2 11.4 19.7 13.3 19.7 16C19.7 18.7 18.2 20.6 15.1 20.6H12.2"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeOpacity="0.52"
          strokeLinecap="round"
        />
        {/* Tilted champagne-bronze orbital trajectory ring (motion & hero bronze ring echo) */}
        <ellipse
          cx="16"
          cy="16"
          rx="13.2"
          ry="5.1"
          transform="rotate(-26 16 16)"
          stroke="#B58B59"
          strokeWidth="1.35"
        />
        {/* Precision champagne-bronze focal node on upper-right orbit */}
        <circle cx="25.2" cy="11.5" r="2.1" fill="#B58B59" />
      </svg>

      <span className="flex flex-col items-start">
        <span
          className={`font-headline tracking-[-0.025em] whitespace-nowrap ${wordmarkClass} ${inkColor}`}
        >
          <span className="font-semibold">Denta</span>
          <span className="font-medium">Motion</span>
        </span>
        {showSubtitle && (
          <span
            className={`font-mono text-[9.5px] leading-3 tracking-[0.12em] uppercase mt-1 ${subtitleColor}`}
          >
            3D Dental Science
          </span>
        )}
      </span>
    </span>
  );
}
