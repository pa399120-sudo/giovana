import React from 'react';
import { Coffee, Compass, Gift, Home, Sparkles, Utensils, Wine } from 'lucide-react';

export const BotanicalCornerTopLeft: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 180 180"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M16 154C24 102 48 62 98 34C122 20 148 15 166 15"
      stroke="#8B6E4E"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <path
      d="M32 134C32 96 58 64 94 52C76 74 58 104 32 134Z"
      stroke="#A3B18A"
      strokeWidth="1.1"
      fill="#A3B18A"
      fillOpacity="0.14"
    />
    <path
      d="M72 58C82 36 108 22 138 24C120 42 98 54 72 58Z"
      stroke="#8B6E4E"
      strokeWidth="1.1"
      fill="#C5A059"
      fillOpacity="0.12"
    />
    <path
      d="M44 92C26 78 20 52 28 32C44 48 52 70 44 92Z"
      stroke="#A3B18A"
      strokeWidth="1.1"
      fill="#A3B18A"
      fillOpacity="0.12"
    />
    <path
      d="M108 32C118 20 132 18 144 26C132 36 118 38 108 32Z"
      stroke="#C5A059"
      strokeWidth="1"
    />
    <circle cx="96" cy="52" r="2.2" fill="#C5A059" />
    <circle cx="52" cy="88" r="1.8" fill="#8B6E4E" />
  </svg>
);

export const BotanicalDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
    <span className="h-px w-16 sm:w-24 bg-[#D8CFC0]" />
    <svg viewBox="0 0 48 24" className="w-10 h-5 text-[#C5A059]" fill="none">
      <path
        d="M24 2C26.5 7 31 10 38 12C31 14 26.5 17 24 22C21.5 17 17 14 10 12C17 10 21.5 7 24 2Z"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="24" cy="12" r="2" fill="currentColor" />
    </svg>
    <span className="h-px w-16 sm:w-24 bg-[#D8CFC0]" />
  </div>
);

export const BotanicalCrest: React.FC<{ monogram?: string }> = ({ monogram = 'G & A' }) => (
  <div className="relative inline-flex items-center justify-center w-36 h-36 mx-auto">
    <svg viewBox="0 0 160 160" className="w-full h-full" fill="none" aria-hidden="true">
      <circle cx="80" cy="80" r="64" stroke="#D8CFC0" strokeWidth="1" />
      <circle cx="80" cy="80" r="56" stroke="#C5A059" strokeWidth="0.9" strokeDasharray="3 4" />
      <path
        d="M80 12C86 22 96 26 106 24C98 32 88 34 80 28C72 34 62 32 54 24C64 26 74 22 80 12Z"
        stroke="#8B6E4E"
        strokeWidth="1.1"
        fill="#A3B18A"
        fillOpacity="0.18"
      />
      <path
        d="M80 148C86 138 96 134 106 136C98 128 88 126 80 132C72 126 62 128 54 136C64 134 74 138 80 148Z"
        stroke="#8B6E4E"
        strokeWidth="1.1"
        fill="#A3B18A"
        fillOpacity="0.18"
      />
    </svg>
    <span className="absolute font-serif text-2xl tracking-[0.18em] text-[#2E1E16] font-medium">
      {monogram}
    </span>
  </div>
);

export const GiftArtFallback: React.FC<{
  imageUrl?: string;
  title: string;
  category: string;
}> = ({ imageUrl, title, category }) => {
  const isSvgPreset = !imageUrl || imageUrl.startsWith('svg:') || imageUrl.startsWith('/src/assets/images/');
  const preset = imageUrl?.replace('svg:', '') || category;

  const Icon =
    preset === 'dinner'
      ? Utensils
      : preset === 'coffee'
      ? Coffee
      : preset === 'home'
      ? Home
      : preset === 'toast'
      ? Wine
      : preset === 'suite'
      ? Sparkles
      : preset === 'honeymoon'
      ? Compass
      : Gift;

  if (!isSvgPreset && imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#F7F1E5] via-[#EFE7D6] to-[#E6DAC4] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      <svg
        viewBox="0 0 120 120"
        className="absolute -right-6 -bottom-6 w-32 h-32 text-[#C5A059]/20"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="46" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="60" cy="60" r="32" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      </svg>
      <div className="w-12 h-12 rounded-full bg-white/85 border border-[#D8CFC0] flex items-center justify-center text-[#8B6E4E] mb-3 shadow-xs">
        <Icon className="w-5 h-5" />
      </div>
      <span className="font-serif italic text-base text-[#5B4636] line-clamp-2 max-w-[180px]">
        {title}
      </span>
    </div>
  );
};
