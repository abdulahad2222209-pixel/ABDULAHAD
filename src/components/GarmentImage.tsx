import React, { useState } from 'react';
import { Shirt } from 'lucide-react';
import { WardrobeCategory } from '../types';

interface GarmentImageProps {
  imageUrl?: string;
  name: string;
  category: WardrobeCategory;
  color: string;
  className?: string;
}

function renderCustomGarmentSvg(type: string, hexColor: string) {
  switch (type) {
    case 'trousers':
      return (
        <svg viewBox="0 0 160 120" className="w-3/4 h-3/4 drop-shadow-sm" aria-hidden="true">
          <path
            d="M52 18 L108 18 L116 106 L88 106 L80 54 L72 106 L44 106 Z"
            fill={hexColor}
            stroke="rgba(0,0,0,0.16)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line x1="53" y1="26" x2="107" y2="26" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <line x1="65" y1="26" x2="63" y2="48" stroke="rgba(0,0,0,0.18)" strokeWidth="1.2" />
          <line x1="95" y1="26" x2="97" y2="48" stroke="rgba(0,0,0,0.18)" strokeWidth="1.2" />
        </svg>
      );
    case 'blazer':
      return (
        <svg viewBox="0 0 160 120" className="w-3/4 h-3/4 drop-shadow-sm" aria-hidden="true">
          <path
            d="M54 18 L68 15 L80 42 L92 15 L106 18 L128 38 L120 96 L104 94 L106 50 L102 104 L58 104 L54 50 L56 94 L40 96 L32 38 Z"
            fill={hexColor}
            stroke="rgba(0,0,0,0.2)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M68 15 L80 48 L92 15" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <circle cx="80" cy="64" r="2.2" fill="rgba(255,255,255,0.45)" />
          <circle cx="80" cy="78" r="2.2" fill="rgba(255,255,255,0.45)" />
        </svg>
      );
    case 'loafers':
      return (
        <svg viewBox="0 0 160 120" className="w-3/4 h-3/4 drop-shadow-sm" aria-hidden="true">
          <path
            d="M26 76 C26 62, 42 56, 56 58 C66 59, 76 68, 96 68 C114 68, 132 72, 134 82 C135 88, 126 92, 110 92 L32 92 C27 92, 26 86, 26 76 Z"
            fill={hexColor}
            stroke="rgba(0,0,0,0.25)"
            strokeWidth="1.5"
          />
          <path d="M56 58 C60 66, 74 68, 86 67" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.6" />
          <rect x="26" y="88" width="107" height="5" rx="1" fill="#111111" opacity="0.7" />
        </svg>
      );
    case 'tote':
      return (
        <svg viewBox="0 0 160 120" className="w-3/4 h-3/4 drop-shadow-sm" aria-hidden="true">
          <path d="M62 42 C62 20, 98 20, 98 42" fill="none" stroke="#B6AC9B" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M44 42 L116 42 L110 102 L50 102 Z"
            fill={hexColor}
            stroke="rgba(0,0,0,0.16)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line x1="46" y1="50" x2="114" y2="50" stroke="rgba(0,0,0,0.12)" strokeWidth="1.2" />
        </svg>
      );
    default:
      return null;
  }
}

export const GarmentImage: React.FC<GarmentImageProps> = ({
  imageUrl,
  name,
  category,
  color,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  const isSvgAsset = imageUrl?.startsWith('svg:');
  if (isSvgAsset && imageUrl) {
    const [, svgType, hexColor] = imageUrl.split(':');
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[#F1EFEA] dark:bg-[#222226] ${className}`}
        role="img"
        aria-label={`${name} (${color} ${category})`}
      >
        {renderCustomGarmentSvg(svgType, hexColor || '#6B6862')}
      </div>
    );
  }

  if (imageUrl && !hasError) {
    return (
      <div className={`relative overflow-hidden bg-[#F1EFEA] dark:bg-[#222226] ${className}`}>
        <img
          src={imageUrl}
          alt={`${name} — ${color} ${category}`}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Zero-broken-image editorial fallback for items added without photo
  return (
    <div
      className={`relative flex flex-col items-center justify-center gap-2 overflow-hidden bg-[#F1EFEA] dark:bg-[#222226] px-4 text-center ${className}`}
      role="img"
      aria-label={`${name} (${category})`}
    >
      <Shirt className="h-7 w-7 text-[#8C8881] dark:text-[#918E88]" strokeWidth={1.35} />
      <div className="space-y-0.5">
        <p className="text-xs font-medium text-[#4A4844] dark:text-[#D1CEC8] line-clamp-1">{name}</p>
        <p className="text-[11px] text-[#7A7670] dark:text-[#9A968F]">
          {color} · {category}
        </p>
      </div>
    </div>
  );
};
