import type { FlagSymbol, Layout } from '../core/types';

export function LayoutPreviewSvg({
  layout,
  className = 'w-11 h-7.5',
}: {
  layout: Layout;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} rounded-[4px] border border-current/25 overflow-hidden shrink-0`}
      aria-hidden="true"
    >
      {/* Base light tint */}
      <rect width="48" height="32" fill="currentColor" fillOpacity="0.1" />

      {layout === 'plain' && (
        <rect width="48" height="32" fill="currentColor" fillOpacity="0.45" />
      )}

      {layout === 'horizontal_bands' && (
        <>
          <rect x="0" y="0" width="48" height="10.6" fill="currentColor" fillOpacity="0.72" />
          <rect x="0" y="10.6" width="48" height="10.8" fill="currentColor" fillOpacity="0.14" />
          <rect x="0" y="21.4" width="48" height="10.6" fill="currentColor" fillOpacity="0.45" />
        </>
      )}

      {layout === 'vertical_bands' && (
        <>
          <rect x="0" y="0" width="16" height="32" fill="currentColor" fillOpacity="0.72" />
          <rect x="16" y="0" width="16" height="32" fill="currentColor" fillOpacity="0.14" />
          <rect x="32" y="0" width="16" height="32" fill="currentColor" fillOpacity="0.45" />
        </>
      )}

      {layout === 'diagonal' && (
        <>
          <polygon points="0,0 40,0 0,26" fill="currentColor" fillOpacity="0.35" />
          <polygon points="48,32 8,32 48,6" fill="currentColor" fillOpacity="0.35" />
          <polygon points="40,0 48,0 48,6 8,32 0,32 0,26" fill="currentColor" fillOpacity="0.82" />
        </>
      )}

      {layout === 'cross' && (
        <>
          <rect width="48" height="32" fill="currentColor" fillOpacity="0.2" />
          <rect x="20.5" y="0" width="7" height="32" fill="currentColor" fillOpacity="0.82" />
          <rect x="0" y="12.5" width="48" height="7" fill="currentColor" fillOpacity="0.82" />
        </>
      )}

      {layout === 'saltire' && (
        <>
          <rect width="48" height="32" fill="currentColor" fillOpacity="0.2" />
          <line
            x1="0"
            y1="0"
            x2="48"
            y2="32"
            stroke="currentColor"
            strokeOpacity="0.82"
            strokeWidth="6.5"
          />
          <line
            x1="48"
            y1="0"
            x2="0"
            y2="32"
            stroke="currentColor"
            strokeOpacity="0.82"
            strokeWidth="6.5"
          />
        </>
      )}

      {layout === 'hoist_triangle' && (
        <>
          <rect x="0" y="0" width="48" height="16" fill="currentColor" fillOpacity="0.18" />
          <rect x="0" y="16" width="48" height="16" fill="currentColor" fillOpacity="0.4" />
          <polygon points="0,0 23,16 0,32" fill="currentColor" fillOpacity="0.85" />
        </>
      )}

      {layout === 'canton' && (
        <>
          <rect x="0" y="0" width="48" height="8" fill="currentColor" fillOpacity="0.22" />
          <rect x="0" y="16" width="48" height="8" fill="currentColor" fillOpacity="0.22" />
          <rect x="0" y="0" width="22" height="16" fill="currentColor" fillOpacity="0.82" />
        </>
      )}

      {layout === 'quartered' && (
        <>
          <rect x="0" y="0" width="24" height="16" fill="currentColor" fillOpacity="0.78" />
          <rect x="24" y="0" width="24" height="16" fill="currentColor" fillOpacity="0.15" />
          <rect x="0" y="16" width="24" height="16" fill="currentColor" fillOpacity="0.15" />
          <rect x="24" y="16" width="24" height="16" fill="currentColor" fillOpacity="0.78" />
        </>
      )}

      {layout === 'bordered' && (
        <>
          <rect width="48" height="32" fill="currentColor" fillOpacity="0.78" />
          <rect x="6" y="5" width="36" height="22" fill="#fffdf9" fillOpacity="0.88" />
          <rect x="6" y="5" width="36" height="22" fill="currentColor" fillOpacity="0.18" />
        </>
      )}

      {layout === 'other' && (
        <>
          <polygon points="0,32 0,0 22,0" fill="currentColor" fillOpacity="0.75" />
          <polygon points="0,32 22,0 44,0" fill="currentColor" fillOpacity="0.32" />
          <polygon points="0,32 48,14 48,32" fill="currentColor" fillOpacity="0.58" />
        </>
      )}
    </svg>
  );
}

export function SymbolPreviewSvg({
  symbol,
  className = 'w-7 h-7',
}: {
  symbol: FlagSymbol;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} shrink-0`}
      aria-hidden="true"
    >
      {symbol === 'star' && (
        <path
          d="M16 4.5l3.35 6.8 7.5 1.1-5.42 5.28 1.28 7.47L16 21.6l-6.71 3.55 1.28-7.47-5.42-5.28 7.5-1.1L16 4.5z"
          fill="currentColor"
        />
      )}

      {symbol === 'crescent' && (
        <path
          d="M19.8 6.2a10 10 0 1 0 0 19.6 8 8 0 1 1 0-19.6z"
          fill="currentColor"
        />
      )}

      {symbol === 'sun' && (
        <>
          <circle cx="16" cy="16" r="5.5" fill="currentColor" />
          <path
            d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M25.2 6.8l-2.8 2.8M9.6 22.4l-2.8 2.8"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </>
      )}

      {symbol === 'disc' && <circle cx="16" cy="16" r="9.5" fill="currentColor" />}

      {symbol === 'coat_of_arms' && (
        <>
          <path
            d="M8 6.5h16v8.5c0 5.5-3.6 9.3-8 11.2-4.4-1.9-8-5.7-8-11.2V6.5z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M16 6.5v19.4M8 14h16" stroke="currentColor" strokeWidth="1.8" />
        </>
      )}

      {symbol === 'animal' && (
        <path
          d="M16 7c1.6 0 2.6 1 3 2.3l6.5-1.6-2.4 4.4 3.4 1.8-5.2 1.8c-.3 2.7-1.6 5-3.3 6.5l1.6 3.3H12.4l1.6-3.3c-1.7-1.5-3-3.8-3.3-6.5l-5.2-1.8 3.4-1.8-2.4-4.4L13 9.3C13.4 8 14.4 7 16 7z"
          fill="currentColor"
        />
      )}

      {symbol === 'plant' && (
        <>
          <path
            d="M16 4.5c5.5 3.6 8.5 8.2 8.5 13.2a8.5 8.5 0 0 1-17 0c0-5 3-9.6 8.5-13.2z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M16 9v18.5M16 14.5l4-2.5M16 18.5l-4-2.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}

      {symbol === 'weapon' && (
        <>
          <path
            d="M24.5 6.5l-12 12M24.5 6.5l-4.5 1M24.5 6.5l-1 4.5M10.5 16.5l5 5M7.5 24.5l4-4"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7.5 6.5l12 12M21.5 16.5l-5 5M24.5 24.5l-4-4"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.65"
          />
        </>
      )}

      {symbol === 'cross_emblem' && (
        <path
          d="M13 5h6v8h8v6h-8v8h-6v-8H5v-6h8V5z"
          fill="currentColor"
        />
      )}

      {symbol === 'geometric_emblem' && (
        <>
          <circle
            cx="16"
            cy="16"
            r="9.5"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle cx="16" cy="16" r="2.3" fill="currentColor" />
          <path
            d="M16 6.5v19M6.5 16h19M9.3 9.3l13.4 13.4M22.7 9.3L9.3 22.7"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </>
      )}

      {symbol === 'union_jack' && (
        <g>
          <rect
            x="3"
            y="7"
            width="26"
            height="18"
            rx="2"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M3.5 7.5l25 17M28.5 7.5l-25 17"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M16 7v18M3 16h26"
            stroke="currentColor"
            strokeWidth="3.4"
          />
        </g>
      )}

      {symbol === 'crown' && (
        <path
          d="M5 23h22l1.5-11-6.5 4.5L16 8.5l-6 8L3.5 12 5 23zm1 3h20"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {symbol === 'text' && (
        <path
          d="M5.5 11.5c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4.5-2 6 0M6 19.5c3.5 2 6.5-2 10 0s6.5 2 10-1M10 24.5h12"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
