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
    <circle cx="96" cy="52" r="2.2" fill="#C5A059" />
    <circle cx="52" cy="88" r="1.8" fill="#8B6E4E" />
  </svg>
);

export const CallaLilyCluster: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 260 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="callaPetalA" x1="40" y1="20" x2="155" y2="145" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFDF9" />
        <stop offset="65%" stopColor="#F3E4D2" />
        <stop offset="100%" stopColor="#DFC3A5" />
      </linearGradient>
      <linearGradient id="callaPetalB" x1="95" y1="75" x2="215" y2="195" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFDF9" />
        <stop offset="60%" stopColor="#F2DFCA" />
        <stop offset="100%" stopColor="#D7B593" />
      </linearGradient>
      <linearGradient id="callaLeaf" x1="25" y1="150" x2="180" y2="210" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#94A17A" />
        <stop offset="100%" stopColor="#6D7A56" />
      </linearGradient>
    </defs>

    {/* Soft botanical stems & pearl berry sprigs */}
    <path d="M58 212C54 176 58 148 76 120" stroke="#7A8662" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M96 214C94 185 112 162 138 145" stroke="#7A8662" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M44 195C28 135 28 74 42 22" stroke="#9B856D" strokeWidth="1.1" strokeLinecap="round" />
    <path d="M136 168C164 128 192 94 222 66" stroke="#9B856D" strokeWidth="1.1" strokeLinecap="round" />

    {/* Pearl buds */}
    <circle cx="38" cy="36" r="4.5" fill="#F2E6D7" stroke="#C5A98A" strokeWidth="0.9" />
    <circle cx="29" cy="54" r="4" fill="#F6EDE2" stroke="#C5A98A" strokeWidth="0.9" />
    <circle cx="48" cy="64" r="4.5" fill="#EFE0CE" stroke="#C5A98A" strokeWidth="0.9" />
    <circle cx="195" cy="84" r="4" fill="#F4E9DA" stroke="#C5A98A" strokeWidth="0.9" />
    <circle cx="208" cy="70" r="3.5" fill="#EFE0CE" stroke="#C5A98A" strokeWidth="0.9" />
    <circle cx="182" cy="100" r="4.2" fill="#F6EDE2" stroke="#C5A98A" strokeWidth="0.9" />

    {/* Sage leaves */}
    <path
      d="M52 214C28 176 34 134 62 114C66 154 68 188 52 214Z"
      fill="url(#callaLeaf)"
      fillOpacity="0.45"
      stroke="#788560"
      strokeWidth="1.1"
    />
    <path
      d="M116 212C146 184 196 174 236 182C202 204 158 214 116 212Z"
      fill="url(#callaLeaf)"
      fillOpacity="0.48"
      stroke="#788560"
      strokeWidth="1.1"
    />

    {/* Upper Calla Lily */}
    <path
      d="M66 138C36 112 34 58 64 32C82 18 124 22 152 38C124 44 114 68 118 98C120 120 94 146 66 138Z"
      fill="url(#callaPetalA)"
      stroke="#C6A684"
      strokeWidth="1.2"
    />
    <path
      d="M68 134C82 104 94 74 96 48"
      stroke="#D4B898"
      strokeWidth="1"
      strokeLinecap="round"
    />
    <path
      d="M84 94C90 74 98 56 105 44"
      stroke="#E4A93B"
      strokeWidth="5"
      strokeLinecap="round"
    />

    {/* Lower Foreground Calla Lily */}
    <path
      d="M94 198C56 176 50 116 86 88C114 68 158 78 190 98C156 104 148 134 152 166C154 188 122 208 94 198Z"
      fill="url(#callaPetalB)"
      stroke="#C09E7A"
      strokeWidth="1.2"
    />
    <path
      d="M118 154C128 130 138 112 146 98"
      stroke="#E5AB3A"
      strokeWidth="5.5"
      strokeLinecap="round"
    />
  </svg>
);

export const SuitJacketIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M16 8L8 13L5 34L12 35L13 19V40H35V19L36 35L43 34L40 13L32 8L28 12L24 22L20 12L16 8Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M20 8L24 14L28 8" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M24 22V40" stroke="currentColor" strokeWidth="1.3" />
    <path d="M18 11L21 20L24 22" stroke="currentColor" strokeWidth="1.2" />
    <path d="M30 11L27 20L24 22" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);

export const BotanicalDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
    <span className="h-px w-12 sm:w-16 bg-[#7B6958]/45" />
    <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#8B6E4E]" fill="none">
      <path
        d="M12 3C13.8 7 17 10.2 21 12C17 13.8 13.8 17 12 21C10.2 17 7 13.8 3 12C7 10.2 10.2 7 12 3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="currentColor"
        fillOpacity="0.16"
      />
    </svg>
    <span className="h-px w-12 sm:w-16 bg-[#7B6958]/45" />
  </div>
);

export const CallaLilyCorner: React.FC<{
  className?: string;
}> = ({ className = '' }) => {
  const [imgError, setImgError] = React.useState(false);

  if (imgError) {
    return (
      <svg
        viewBox="0 0 180 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M90 220C82 170 92 120 120 80"
          stroke="#7A8662"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M84 140C54 112 52 58 82 32C100 18 134 24 156 42C132 50 126 78 128 106C130 128 106 148 84 140Z"
          fill="#F7EDE0"
          stroke="#C6A684"
          strokeWidth="1.3"
        />
      </svg>
    );
  }

  return (
    <img
      src="/assets/aistudio/Gemini_Generated_Image_e95570c2654fdcaf_89d83f06.png"
      alt=""
      aria-hidden="true"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`h-auto select-none pointer-events-none object-contain ${className}`}
    />
  );
};

export const WeddingArchIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 260 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="130" cy="118" rx="92" ry="70" fill="#F3ECE0" fillOpacity="0.65" />
    {/* Arch steps & horizon */}
    <line x1="28" y1="184" x2="232" y2="184" stroke="#D5C8B5" strokeWidth="1.4" strokeLinecap="round" />
    <line x1="48" y1="191" x2="212" y2="191" stroke="#E2D8C7" strokeWidth="1.2" strokeLinecap="round" />
    {/* Outer & inner arch */}
    <path
      d="M72 184V104C72 72 98 46 130 46C162 46 188 72 188 104V184"
      stroke="#3D2B20"
      strokeWidth="1.4"
    />
    <path
      d="M84 184V108C84 82 104 62 130 62C156 62 176 82 176 108V184"
      stroke="#A88A64"
      strokeWidth="1.1"
    />
    {/* Top pendant ornament */}
    <circle cx="130" cy="40" r="3" fill="#B8935A" />
    <line x1="130" y1="46" x2="130" y2="62" stroke="#A88A64" strokeWidth="1" />
    <circle cx="130" cy="65" r="2.5" fill="#B8935A" />
    {/* Draped garland */}
    <path
      d="M74 108C96 122 164 122 186 108"
      stroke="#B8935A"
      strokeWidth="1"
      strokeDasharray="3 3"
    />
    {/* Intertwined rings */}
    <circle cx="122" cy="144" r="14" stroke="#A88A64" strokeWidth="1.4" />
    <circle cx="138" cy="144" r="14" stroke="#7A8662" strokeWidth="1.4" />
    {/* Side botanical leaves */}
    <path d="M68 168C58 158 56 144 64 134C72 146 74 158 68 168Z" fill="#95A47A" fillOpacity="0.55" stroke="#7A8662" strokeWidth="1" />
    <path d="M192 168C202 158 204 144 196 134C188 146 186 158 192 168Z" fill="#95A47A" fillOpacity="0.55" stroke="#7A8662" strokeWidth="1" />
  </svg>
);

export const BotanicalCrest: React.FC<{ monogram?: string }> = ({ monogram = 'G & A' }) => (
  <div className="relative inline-flex items-center justify-center w-28 h-28 mx-auto">
    <svg viewBox="0 0 160 160" className="w-full h-full" fill="none" aria-hidden="true">
      <circle cx="80" cy="80" r="64" stroke="#D8CFC0" strokeWidth="1" />
      <circle cx="80" cy="80" r="56" stroke="#C5A059" strokeWidth="0.9" strokeDasharray="3 4" />
    </svg>
    <span className="absolute font-serif text-xl tracking-[0.18em] text-[#2E1E16] font-medium">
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
