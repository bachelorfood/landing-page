import { useId } from 'react';

/**
 * Bachelor Food brand mark.
 *
 * Redrawn as a vector from the official logo artwork
 * (public/assets/Screenshot 2025-05-27 100029.png): a forward-leaning orange "B"
 * on a white rounded tile, where the upper bowl's counter is a serving cloche
 * (dome, knob, highlight) sitting on a plate bar.
 *
 * Shared geometry lives in BRAND_MARK_PATHS so the favicon (public/assets/favicon.svg)
 * can be kept identical.
 */
export const BRAND_MARK_PATHS = {
  // Orange "B" silhouette: slanted stem, rounded upper bowl ending in a point,
  // fuller lower bowl.
  letter:
    'M32.6 11H57C72 11 81.5 17.6 81.5 28.4C81.5 34.9 79 39.4 74.5 43L75.6 50.5C80.4 53.4 82.2 58.3 82.2 63.6C82.2 76.1 72.2 83 58 83H17.5Z',
  // Cloche dome: half-ellipse that breaks out through the notch on the right.
  dome: 'M30.5 50.5C30.5 39.4 40.8 30.3 53.5 30.3C66.2 30.3 76.5 39.4 76.5 50.5Z',
  // Knob on top of the dome.
  knob: 'M50.1 28.6V27.3C50.1 25.6 51.3 24.3 52.8 24.3C54.3 24.3 55.5 25.6 55.5 27.3V28.6Z',
  // Highlight crescent inside the dome.
  shine: 'M48.2 34.1C42.4 36.4 39.5 42.2 39.6 50.5H43.2C43.3 43.8 45 38.4 48.2 34.1Z',
  // Plate the cloche rests on.
  plate: { x: 28.4, y: 51.4, width: 46.8, height: 4.6, rx: 2.3 },
} as const;

type MarkProps = {
  size?: number;
  className?: string;
  /** Accessible name. Pass an empty string when the mark sits next to visible brand text. */
  title?: string;
  /** Draw the soft drop shadow from the original artwork. */
  shadow?: boolean;
};

export function BrandMark({ size = 40, className = '', title = 'Bachelor Food', shadow = false }: MarkProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `bf-grad-${uid}`;
  const shineId = `bf-tile-${uid}`;
  const shadowId = `bf-shadow-${uid}`;
  const decorative = title === '';
  const P = BRAND_MARK_PATHS;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : title}
    >
      <defs>
        <linearGradient id={gradId} x1="20" y1="10" x2="80" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FF7A1F" />
          <stop offset="0.55" stopColor="#F4601A" />
          <stop offset="1" stopColor="#D9480B" />
        </linearGradient>
        <linearGradient id={shineId} x1="50" y1="2" x2="50" y2="98" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#FFF4EC" />
        </linearGradient>
        {shadow && (
          <filter id={shadowId} x="-20%" y="-20%" width="150%" height="150%">
            <feDropShadow dx="2.5" dy="3.5" stdDeviation="2.5" floodColor="#180E04" floodOpacity="0.28" />
          </filter>
        )}
      </defs>

      {/* Tile */}
      <rect
        x="3" y="3" width="94" height="94" rx="21"
        fill={`url(#${shineId})`}
        stroke="#F4601A"
        strokeWidth="1.6"
        filter={shadow ? `url(#${shadowId})` : undefined}
      />

      {/* Letter B */}
      <path d={P.letter} fill={`url(#${gradId})`} />

      {/* Cloche cut into the upper bowl */}
      <path d={P.dome} fill="#FFFFFF" />
      <path d={P.knob} fill="#FFFFFF" />
      <path d={P.shine} fill={`url(#${gradId})`} />
      <rect {...P.plate} fill="#FFFFFF" />
    </svg>
  );
}

type LogoProps = {
  size?: number;
  /** Background the logo sits on: picks wordmark colours. */
  tone?: 'light' | 'dark' | 'orange';
  tagline?: string | null;
  className?: string;
  shadow?: boolean;
};

const WORDMARK_TONES = {
  light:  { name: 'text-bf-orange', tag: 'text-bf-muted' },
  dark:   { name: 'text-white',     tag: 'text-white/45' },
  orange: { name: 'text-white',     tag: 'text-white/75' },
} as const;

/** Mark + "Bachelor Food" wordmark. */
export default function BrandLogo({ size = 40, tone = 'light', tagline = 'Home Kitchen', className = '', shadow = false }: LogoProps) {
  const t = WORDMARK_TONES[tone];
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <BrandMark size={size} title="" shadow={shadow} className="logo-wrap shrink-0" />
      <span className="leading-none text-left">
        <span className={`block font-serif font-black tracking-tight leading-none ${t.name}`} style={{ fontSize: Math.round(size * 0.5) }}>
          Bachelor Food
        </span>
        {tagline && (
          <span className={`block text-[10px] font-semibold tracking-[0.18em] uppercase leading-none mt-1.5 ${t.tag}`}>
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
