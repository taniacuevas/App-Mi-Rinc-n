import { useState } from 'react';
import { BookOpen, Clapperboard, Gamepad2, Utensils } from 'lucide-react';
import { MediaPalette } from '../types';

interface MediaArtworkProps {
  kind: 'movie' | 'book' | 'game' | 'food';
  title: string;
  subtitle?: string;
  imageUrl?: string;
  artworkVariant?: string;
  palette: MediaPalette;
  className?: string;
  imgClassName?: string;
  compactFallback?: boolean;
}

function renderCustomSvgScene(
  kind: 'movie' | 'book' | 'game' | 'food',
  accent: string,
  variant?: string
) {
  switch (variant) {
    case 'action-rooftop':
    case 'action-helicopter':
      return (
        <>
          <rect x="14" y="96" width="30" height="104" fill={accent} fillOpacity="0.16" />
          <rect x="52" y="72" width="36" height="128" fill={accent} fillOpacity="0.22" />
          <rect x="96" y="106" width="32" height="94" fill={accent} fillOpacity="0.14" />
          <rect x="138" y="64" width="44" height="136" fill={accent} fillOpacity="0.2" />
          <line x1="16" y1="36" x2="184" y2="84" stroke={accent} strokeOpacity="0.65" strokeWidth="2.5" strokeDasharray="8 4" />
          <circle cx="145" cy="44" r="22" stroke={accent} strokeWidth="1.5" fill={accent} fillOpacity="0.15" />
        </>
      );
    case 'action-train':
      return (
        <>
          <path d="M0 155 Q100 95 200 135 L200 200 L0 200 Z" fill={accent} fillOpacity="0.18" />
          <rect x="20" y="102" width="145" height="26" rx="6" stroke={accent} strokeWidth="2" fill={accent} fillOpacity="0.15" />
          <line x1="0" y1="136" x2="200" y2="136" stroke={accent} strokeWidth="2" strokeDasharray="8 5" />
          <circle cx="52" cy="115" r="5" fill={accent} />
          <circle cx="80" cy="115" r="5" fill={accent} />
          <circle cx="108" cy="115" r="5" fill={accent} />
        </>
      );
    case 'action-tokyo':
    case 'action-harbor':
      return (
        <>
          <path d="M45 55 L155 55 M55 72 L145 72 M68 55 L62 150 M132 55 L138 150" stroke={accent} strokeWidth="3" fill="none" />
          <circle cx="100" cy="108" r="44" stroke={accent} strokeWidth="1.5" strokeDasharray="5 5" fill={accent} fillOpacity="0.1" />
          <line x1="25" y1="170" x2="175" y2="40" stroke={accent} strokeOpacity="0.45" strokeWidth="2" />
        </>
      );
    case 'action-desert':
    case 'action-eclipse':
      return (
        <>
          <circle cx="100" cy="76" r="38" fill="#0B0512" stroke={accent} strokeWidth="3" />
          <circle cx="100" cy="76" r="52" stroke={accent} strokeOpacity="0.45" strokeDasharray="6 4" strokeWidth="1.5" fill="none" />
          <path d="M0 156 Q60 120 120 148 T200 132 L200 200 L0 200 Z" fill={accent} fillOpacity="0.2" />
        </>
      );
    case 'action-zero':
    case 'action-phoenix':
      return (
        <>
          <polygon points="100,24 148,144 100,118 52,144" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="2" />
          <line x1="18" y1="160" x2="182" y2="46" stroke={accent} strokeOpacity="0.55" strokeWidth="2" />
          <circle cx="100" cy="84" r="14" fill={accent} fillOpacity="0.65" />
        </>
      );
    case 'scifi-orbit':
    case 'scifi-neon':
      return (
        <>
          <circle cx="108" cy="84" r="36" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="1.6" />
          <ellipse cx="108" cy="84" rx="74" ry="18" transform="rotate(-18 108 84)" stroke={accent} strokeWidth="1.8" fill="none" />
          <circle cx="42" cy="40" r="3" fill={accent} />
          <circle cx="164" cy="52" r="2.5" fill={accent} />
          <circle cx="152" cy="145" r="3.5" fill={accent} />
        </>
      );
    case 'thriller-mic':
      return (
        <>
          <rect x="86" y="42" width="28" height="52" rx="14" stroke={accent} strokeWidth="2" fill={accent} fillOpacity="0.18" />
          <path d="M74 78 A26 26 0 0 0 126 78 M100 104 L100 132 M82 132 L118 132" stroke={accent} strokeWidth="2" fill="none" />
          <path d="M35 84 Q52 60 52 84 T35 110 M165 84 Q148 60 148 84 T165 110" stroke={accent} strokeOpacity="0.6" strokeWidth="1.6" fill="none" />
        </>
      );
    case 'comedy-party':
    case 'anime-castle':
      return (
        <>
          <polygon points="100,28 145,86 125,86 125,148 75,148 75,86 55,86" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.8" />
          <circle cx="45" cy="48" r="10" fill={accent} fillOpacity="0.3" />
          <circle cx="156" cy="58" r="14" fill={accent} fillOpacity="0.22" />
        </>
      );
    case 'romance-cafe':
    case 'romance-cabin':
      return (
        <>
          <path d="M62 86 H134 V118 A32 32 0 0 1 70 118 Z" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="2" />
          <path d="M134 92 H146 A10 10 0 0 1 146 112 H134" stroke={accent} strokeWidth="2" fill="none" />
          <path d="M84 70 Q78 55 88 44 M106 70 Q100 55 110 44" stroke={accent} strokeWidth="1.8" fill="none" />
          <circle cx="150" cy="42" r="18" fill={accent} fillOpacity="0.15" />
        </>
      );
    case 'romance-lisboa':
    case 'romance-florencia':
      return (
        <>
          <rect x="52" y="54" width="96" height="62" rx="14" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="2" />
          <rect x="64" y="66" width="28" height="22" rx="4" fill={accent} fillOpacity="0.28" />
          <rect x="108" y="66" width="28" height="22" rx="4" fill={accent} fillOpacity="0.28" />
          <path d="M15 144 Q100 128 185 144" stroke={accent} strokeWidth="2" fill="none" />
        </>
      );
    case 'romance-rain':
    case 'romance-bookshop':
      return (
        <>
          <path d="M40 96 Q100 32 160 96 Z" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2" />
          <path d="M100 96 V148 Q100 162 86 160" stroke={accent} strokeWidth="2.5" fill="none" />
          <line x1="34" y1="36" x2="26" y2="56" stroke={accent} strokeOpacity="0.6" strokeWidth="1.8" />
          <line x1="158" y1="32" x2="150" y2="52" stroke={accent} strokeOpacity="0.6" strokeWidth="1.8" />
          <line x1="176" y1="68" x2="168" y2="88" stroke={accent} strokeOpacity="0.5" strokeWidth="1.8" />
        </>
      );
    case 'fantasy-forest':
    case 'fantasy-tower':
    case 'mystery-garden':
    case 'mystery-clock':
    case 'contemporary-vinyl':
      return (
        <>
          <circle cx="100" cy="86" r="46" fill={accent} fillOpacity="0.16" stroke={accent} strokeWidth="2" />
          <circle cx="100" cy="86" r="26" stroke={accent} strokeDasharray="4 4" strokeWidth="1.4" fill="none" />
          <circle cx="100" cy="86" r="8" fill={accent} fillOpacity="0.65" />
          <path d="M30 156 Q100 124 170 156" stroke={accent} strokeWidth="1.6" fill="none" />
        </>
      );
    case 'game-kyoto':
    case 'game-bakery':
    case 'game-lotus':
      return (
        <>
          <circle cx="100" cy="84" r="46" fill={accent} fillOpacity="0.18" />
          <path d="M52 104 Q100 44 148 104 Z" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2" />
          <circle cx="52" cy="48" r="6" fill={accent} />
          <circle cx="152" cy="52" r="8" fill={accent} fillOpacity="0.6" />
        </>
      );
    case 'game-valkyrie':
    case 'game-bastion':
    case 'game-parkour':
    case 'game-orion':
      return (
        <>
          <polygon points="100,24 156,74 132,146 68,146 44,74" stroke={accent} strokeWidth="2" fill={accent} fillOpacity="0.14" />
          <path d="M100 38 L100 132 M68 78 L132 78" stroke={accent} strokeWidth="2" />
        </>
      );
    case 'game-island':
    case 'game-retro':
    case 'game-dodge':
    case 'game-2048':
      return (
        <>
          <circle cx="100" cy="80" r="40" fill={accent} fillOpacity="0.24" />
          <line x1="28" y1="88" x2="172" y2="88" stroke={accent} strokeWidth="2" />
          <line x1="42" y1="104" x2="158" y2="104" stroke={accent} strokeWidth="1.5" />
          <line x1="56" y1="120" x2="144" y2="120" stroke={accent} strokeWidth="1.5" />
        </>
      );
    default:
      if (kind === 'food') {
        return (
          <>
            <circle cx="104" cy="92" r="56" stroke={accent} strokeWidth="2" fill={accent} fillOpacity="0.14" />
            <circle cx="104" cy="92" r="36" stroke={accent} strokeOpacity="0.6" strokeDasharray="5 4" strokeWidth="1.5" fill="none" />
            <circle cx="88" cy="84" r="8" fill={accent} fillOpacity="0.45" />
            <circle cx="118" cy="98" r="10" fill={accent} fillOpacity="0.35" />
          </>
        );
      }
      if (kind === 'movie') {
        return (
          <>
            <circle cx="145" cy="48" r="50" stroke={accent} strokeWidth="1.5" fill="none" strokeDasharray="6 6" />
            <polygon points="24,172 108,58 186,172" fill={accent} fillOpacity="0.16" />
          </>
        );
      }
      return (
        <>
          <circle cx="100" cy="84" r="50" stroke={accent} strokeWidth="1.6" fill={accent} fillOpacity="0.14" />
          <path d="M25 158 Q100 116 175 158" stroke={accent} strokeWidth="1.6" fill="none" />
        </>
      );
  }
}

export function MediaArtwork({
  kind,
  title,
  subtitle,
  imageUrl,
  artworkVariant,
  palette,
  className = '',
  imgClassName = '',
  compactFallback = false,
}: MediaArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const Icon =
    kind === 'movie'
      ? Clapperboard
      : kind === 'book'
        ? BookOpen
        : kind === 'game'
          ? Gamepad2
          : Utensils;

  const showImage = Boolean(imageUrl) && !imgFailed;

  if (showImage) {
    return (
      <div
        className={`relative overflow-hidden ${className}`}
        style={{
          background: `linear-gradient(145deg, ${palette.from}, ${palette.via ?? palette.to}, ${palette.to})`,
        }}
      >
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#130B1A]/75 via-transparent to-transparent"
        />
      </div>
    );
  }

  const gradId = `grad-${title.replace(/[^a-zA-Z0-9]/g, '')}-${artworkVariant ?? kind}`;

  return (
    <div
      className={`relative isolate flex flex-col justify-between overflow-hidden ${compactFallback ? 'p-2.5' : 'p-3.5'} ${className}`}
      style={{
        background: `linear-gradient(145deg, ${palette.from}, ${palette.via ?? palette.to}, ${palette.to})`,
      }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 200 200"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id={gradId} cx="68%" cy="28%" r="65%">
            <stop offset="0%" stopColor={palette.accent} stopOpacity="0.68" />
            <stop offset="100%" stopColor={palette.to} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="200" height="200" fill={`url(#${gradId})`} />
        {renderCustomSvgScene(kind, palette.accent, artworkVariant)}
      </svg>

      <div className="relative z-10 flex items-center justify-between">
        <span
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-black/35 backdrop-blur-sm"
          style={{ color: palette.accent }}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>

      <div className="relative z-10 mt-auto">
        {subtitle && (
          <p className="truncate text-[11px] font-medium text-white/85">{subtitle}</p>
        )}
        <p className="line-clamp-2 font-display text-sm font-bold leading-snug text-white">
          {title}
        </p>
      </div>
    </div>
  );
}
