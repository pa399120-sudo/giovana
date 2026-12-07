import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { getPublicShareUrl } from '../../utils/inviteUrl';

/**
 * Fine horizontal hairline with centered 4-petal cross/diamond rosette matching the physical card
 */
export const StationeryDivider: React.FC<{ className?: string; wide?: boolean }> = ({
  className = '',
  wide = false,
}) => (
  <div className={`flex items-center justify-center gap-2 ${wide ? 'w-full' : 'w-44 mx-auto'} ${className}`}>
    <span className="h-px flex-1 bg-[#3D281D]/45" />
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-3.5 h-3.5 text-[#3D281D] shrink-0"
      aria-hidden="true"
    >
      <path
        d="M10 2C11.3 5.5 14.5 8.7 18 10C14.5 11.3 11.3 14.5 10 18C8.7 14.5 5.5 11.3 2 10C5.5 8.7 8.7 5.5 10 2Z"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="#FAF7F2"
      />
      <circle cx="10" cy="10" r="1.4" fill="currentColor" />
    </svg>
    <span className="h-px flex-1 bg-[#3D281D]/45" />
  </div>
);

/**
 * Tiny 4-petal rosette ornament used below headings like DRESS CODE
 */
export const TinyRosette: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-3.5 h-3.5 text-[#3D281D] mx-auto ${className}`}
    aria-hidden="true"
  >
    <path
      d="M10 2C11.3 5.5 14.5 8.7 18 10C14.5 11.3 11.3 14.5 10 18C8.7 14.5 5.5 11.3 2 10C5.5 8.7 8.7 5.5 10 2Z"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <circle cx="10" cy="10" r="1.2" fill="currentColor" />
  </svg>
);

/**
 * Minimalist fine-line suit icon matching the Dress Code panel
 */
export const SuitLineIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Jacket outer silhouette */}
    <path
      d="M22 12L12 18L8 44L16 46L18 28V54H46V28L48 46L56 44L52 18L42 12L36 16H28L22 12Z"
      stroke="#2E1E16"
      strokeWidth="1.6"
      strokeLinejoin="round"
      fill="#FAF7F2"
    />
    {/* Lapels */}
    <path d="M24 13L32 32L40 13" stroke="#2E1E16" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M22 13L27 22L24 25L32 32" stroke="#2E1E16" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M42 13L37 22L40 25L32 32" stroke="#2E1E16" strokeWidth="1.2" strokeLinejoin="round" />
    {/* Shirt collar & tie */}
    <path d="M28 12L32 18L36 12" stroke="#2E1E16" strokeWidth="1.2" />
    <path d="M32 18L30.5 28L32 31L33.5 28L32 18Z" fill="#2E1E16" fillOpacity="0.8" />
    {/* Jacket buttons & pocket */}
    <circle cx="32" cy="38" r="1.2" fill="#2E1E16" />
    <circle cx="32" cy="45" r="1.2" fill="#2E1E16" />
    <path d="M37 28H42" stroke="#2E1E16" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

/**
 * Minimalist fine-line clock icon matching the Center Panel time block
 */
export const InvitationClockIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="18" cy="18" r="14" stroke="#2E1E16" strokeWidth="1.4" />
    <path d="M18 10V18.5L23.5 21.5" stroke="#2E1E16" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Watercolor-inspired Calla Lilies (Copo-de-Leite), sage olive leaves, and pearl-berry cluster
 */
export const CallaLilySpraySVG: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 320 380"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="callaPetalWarm" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFDF9" />
        <stop offset="55%" stopColor="#F2DFCE" />
        <stop offset="100%" stopColor="#D7B79B" />
      </linearGradient>
      <linearGradient id="callaPetalInner" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#E6C9B0" />
        <stop offset="100%" stopColor="#C39D7D" />
      </linearGradient>
      <linearGradient id="callaSpadix" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="#F5C347" />
        <stop offset="100%" stopColor="#CE8217" />
      </linearGradient>
      <linearGradient id="sageLeaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#9DA87B" />
        <stop offset="100%" stopColor="#6B754B" />
      </linearGradient>
      <radialGradient id="pearlBerry" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#FFFDF9" />
        <stop offset="65%" stopColor="#E7D3BE" />
        <stop offset="100%" stopColor="#C8AA8E" />
      </radialGradient>
    </defs>

    {/* Background slender botanical stems & pearl berries */}
    <path d="M48 375C58 295 50 185 38 68" stroke="#8C8D6B" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M62 375C92 310 155 245 215 170" stroke="#8C8D6B" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M98 375C148 345 212 325 270 300" stroke="#8C8D6B" strokeWidth="1.3" strokeLinecap="round" />

    {/* Top Pearl Berry Sprig */}
    <path d="M40 130C35 102 44 74 52 50" stroke="#9B8F7A" strokeWidth="1.1" />
    <circle cx="52" cy="48" r="7" fill="url(#pearlBerry)" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="38" cy="64" r="6.5" fill="url(#pearlBerry)" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="56" cy="74" r="6" fill="url(#pearlBerry)" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="35" cy="88" r="6.5" fill="url(#pearlBerry)" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="55" cy="96" r="5.5" fill="url(#pearlBerry)" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="28" cy="110" r="6" fill="url(#pearlBerry)" stroke="#C6AE94" strokeWidth="0.6" />

    {/* Mid-right Pearl Berry Sprig */}
    <path d="M168 212C190 192 215 175 242 154" stroke="#9B8F7A" strokeWidth="1.1" />
    <circle cx="244" cy="152" r="6" fill="url(#pearlBerry)" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="222" cy="156" r="5.8" fill="url(#pearlBerry)" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="233" cy="172" r="5.8" fill="url(#pearlBerry)" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="206" cy="176" r="6.2" fill="url(#pearlBerry)" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="218" cy="193" r="5.5" fill="url(#pearlBerry)" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="192" cy="197" r="6" fill="url(#pearlBerry)" stroke="#C6AE94" strokeWidth="0.6" />

    {/* Sage Olive Leaves */}
    <path d="M70 355C108 312 162 292 222 308C178 345 118 364 70 355Z" fill="url(#sageLeaf)" fillOpacity="0.88" stroke="#5A633E" strokeWidth="0.8" />
    <path d="M74 353C124 332 168 318 216 309" stroke="#EAE4D3" strokeWidth="0.8" strokeOpacity="0.6" />

    <path d="M138 352C176 330 226 322 276 346C232 372 178 372 138 352Z" fill="url(#sageLeaf)" fillOpacity="0.72" stroke="#5A633E" strokeWidth="0.8" />
    <path d="M144 352C188 346 230 344 270 346" stroke="#EAE4D3" strokeWidth="0.8" strokeOpacity="0.55" />

    <path d="M146 218C178 188 214 182 246 206C216 230 176 234 146 218Z" fill="url(#sageLeaf)" fillOpacity="0.82" stroke="#5A633E" strokeWidth="0.8" />

    {/* Upper Calla Lily (Copo-de-Leite) */}
    <g transform="translate(8, 86)">
      {/* Stem */}
      <path d="M52 170C46 196 42 232 40 282" stroke="#7E895D" strokeWidth="5.5" strokeLinecap="round" />
      {/* Inner throat shadow */}
      <path
        d="M52 170C30 130 24 84 42 54C64 18 118 8 176 28C152 44 134 72 126 112C116 146 86 168 52 170Z"
        fill="url(#callaPetalInner)"
      />
      {/* Golden spadix */}
      <path
        d="M66 130C78 102 92 78 106 58"
        stroke="url(#callaSpadix)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {/* Outer graceful folded trumpet petal */}
      <path
        d="M52 170C14 146 10 92 38 56C66 20 124 8 184 24C198 28 206 31 214 34C182 42 156 64 138 104C116 150 86 174 52 170Z"
        fill="url(#callaPetalWarm)"
        stroke="#BA9A7E"
        strokeWidth="1"
      />
      <path
        d="M52 170C74 140 94 114 120 96C146 78 164 62 174 42"
        stroke="#C7A688"
        strokeWidth="0.8"
        strokeOpacity="0.6"
      />
    </g>

    {/* Lower Larger Calla Lily (Copo-de-Leite) */}
    <g transform="translate(4, 198)">
      {/* Stem */}
      <path d="M62 152C56 172 52 184 50 186" stroke="#7E895D" strokeWidth="6" strokeLinecap="round" />
      {/* Inner curl shadow */}
      <path
        d="M62 156C38 116 32 72 56 44C82 14 144 6 206 28C178 46 158 76 148 112C136 144 98 158 62 156Z"
        fill="url(#callaPetalInner)"
      />
      {/* Golden spadix */}
      <path
        d="M78 118C94 92 110 70 128 50"
        stroke="url(#callaSpadix)"
        strokeWidth="9.5"
        strokeLinecap="round"
      />
      {/* Outer folded trumpet petal */}
      <path
        d="M62 156C22 132 16 78 48 44C82 8 148 2 216 26C232 32 242 36 250 38C214 48 182 70 162 108C138 148 98 162 62 156Z"
        fill="url(#callaPetalWarm)"
        stroke="#BA9A7E"
        strokeWidth="1"
      />
      {/* Soft edge curl */}
      <path
        d="M62 156C88 128 114 102 146 86C174 72 192 54 204 38"
        stroke="#C7A688"
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
    </g>

    {/* Subtle botanical line-art accent */}
    <path d="M188 116C205 128 214 142 212 162" stroke="#C7A688" strokeWidth="0.7" strokeOpacity="0.55" />
    <path d="M210 245C226 256 234 270 230 288" stroke="#C7A688" strokeWidth="0.7" strokeOpacity="0.55" />
  </svg>
);

/**
 * Compact corner Calla Lily spray for top-right / bottom-right stationery panels
 */
export const CallaCornerAccentSVG: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 220 150"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="cornerPetal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFDF9" />
        <stop offset="60%" stopColor="#EED9C6" />
        <stop offset="100%" stopColor="#CFAF92" />
      </linearGradient>
      <linearGradient id="cornerLeaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#9DA87B" />
        <stop offset="100%" stopColor="#6B754B" />
      </linearGradient>
    </defs>

    {/* Sweeping stems */}
    <path d="M220 12C155 16 86 30 26 62" stroke="#8C8D6B" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M220 26C174 36 124 60 88 94" stroke="#8C8D6B" strokeWidth="1" strokeLinecap="round" />

    {/* Leaves */}
    <path d="M124 22C98 16 74 28 62 46C88 46 112 36 124 22Z" fill="url(#cornerLeaf)" fillOpacity="0.85" />
    <path d="M162 48C144 64 134 86 140 106C160 92 168 70 162 48Z" fill="url(#cornerLeaf)" fillOpacity="0.75" />
    <path d="M88 42C72 52 56 68 54 84C72 78 86 60 88 42Z" fill="url(#cornerLeaf)" fillOpacity="0.7" />

    {/* Calla Lily bloom */}
    <path d="M210 4C186 2 152 14 138 38C124 62 138 88 164 82C188 76 208 46 216 14Z" fill="url(#cornerPetal)" stroke="#B99679" strokeWidth="0.9" />
    <path d="M150 56C162 40 176 28 190 20" stroke="#E5A224" strokeWidth="5.5" strokeLinecap="round" />

    {/* Pearl berry clusters */}
    <circle cx="116" cy="52" r="4.5" fill="#F3E6D6" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="104" cy="60" r="4" fill="#F3E6D6" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="122" cy="66" r="4" fill="#F3E6D6" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="188" cy="86" r="4.5" fill="#F3E6D6" stroke="#C6AE94" strokeWidth="0.6" />
    <circle cx="176" cy="96" r="4" fill="#F3E6D6" stroke="#C6AE94" strokeWidth="0.6" />
  </svg>
);

/**
 * Live scannable QR Code for the right panel of the physical-inspired invitation
 */
export const InvitationPanelQRCode: React.FC = () => {
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    const shareUrl = getPublicShareUrl();
    QRCode.toDataURL(shareUrl, {
      width: 180,
      margin: 1,
      color: { dark: '#2E1E16', light: '#FAF7F2' },
      errorCorrectionLevel: 'M',
    })
      .then((dataUrl) => setQrUrl(dataUrl))
      .catch(() => setQrUrl(''));
  }, []);

  if (!qrUrl) {
    return (
      <div className="w-28 h-28 mx-auto border border-[#3D281D]/30 bg-[#FAF7F2] flex items-center justify-center text-[10px] text-[#7C6555]">
        QR Code
      </div>
    );
  }

  return (
    <img
      src={qrUrl}
      alt="QR Code para confirmar presença"
      className="w-28 h-28 sm:w-32 sm:h-32 mx-auto border border-[#3D281D]/20 rounded-sm shadow-2xs"
    />
  );
};
