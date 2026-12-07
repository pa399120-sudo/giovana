import React from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { formatWeddingDate } from '../../utils/dateUtils';
import { CallaCornerAccentSVG, StationeryDivider } from './CallaLilyArtwork';

/**
 * Fine-line botanical & architectural SVG corner ornament
 */
export const FloralCornerSVG: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 180 180"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Outer double filigree border lines */}
    <path
      d="M12 168V28C12 19.1634 19.1634 12 28 12H168"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeOpacity="0.65"
    />
    <path
      d="M22 152V32C22 26.4772 26.4772 22 32 22H152"
      stroke="currentColor"
      strokeWidth="0.75"
      strokeOpacity="0.35"
    />
    {/* Corner geometric diamond */}
    <path d="M22 22L31 22L22 31Z" fill="currentColor" fillOpacity="0.35" />
    {/* Main curving botanical stem */}
    <path
      d="M26 132C28 96 42 64 68 42C88 25 114 21 142 22"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <path
      d="M36 96C50 74 70 55 96 42"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeLinecap="round"
      strokeOpacity="0.7"
    />
    {/* Olive leaves along stem */}
    <path
      d="M30 112C20 105 18 93 26 88C34 93 36 104 30 112Z"
      stroke="currentColor"
      strokeWidth="1"
      fill="currentColor"
      fillOpacity="0.12"
    />
    <path
      d="M38 92C48 90 54 99 47 107C39 107 35 98 38 92Z"
      stroke="currentColor"
      strokeWidth="1"
      fill="currentColor"
      fillOpacity="0.12"
    />
    <path
      d="M46 72C36 65 36 53 45 50C52 55 52 65 46 72Z"
      stroke="currentColor"
      strokeWidth="1"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path
      d="M64 52C74 53 79 62 72 69C64 68 60 59 64 52Z"
      stroke="currentColor"
      strokeWidth="1"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path
      d="M84 37C77 27 81 17 91 18C97 24 93 34 84 37Z"
      stroke="currentColor"
      strokeWidth="1"
      fill="currentColor"
      fillOpacity="0.12"
    />
    <path
      d="M108 26C116 32 116 42 107 45C101 40 101 31 108 26Z"
      stroke="currentColor"
      strokeWidth="1"
      fill="currentColor"
      fillOpacity="0.12"
    />
    {/* Delicate blossom accents */}
    <circle cx="52" cy="52" r="8" stroke="currentColor" strokeWidth="1" fill="currentColor" fillOpacity="0.08" />
    <circle cx="76" cy="40" r="4" stroke="currentColor" strokeWidth="0.9" fill="currentColor" fillOpacity="0.15" />
    <circle cx="40" cy="78" r="3.5" stroke="currentColor" strokeWidth="0.9" fill="currentColor" fillOpacity="0.15" />
    <circle cx="126" cy="24" r="2.2" fill="currentColor" fillOpacity="0.55" />
    <circle cx="24" cy="126" r="2.2" fill="currentColor" fillOpacity="0.55" />
  </svg>
);

/**
 * Botanical crest surrounding the couple's monogram in warm antique gold & espresso ink
 */
export const MonogramBotanicalCrest: React.FC<{ monogram: string }> = ({ monogram }) => (
  <div className="relative inline-flex items-center justify-center w-36 h-36 sm:w-44 sm:h-44 select-none">
    <svg
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="absolute inset-0 w-full h-full text-[#8C6D3F]"
      aria-hidden="true"
    >
      <circle cx="110" cy="110" r="96" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 4" strokeOpacity="0.45" />
      <circle cx="110" cy="110" r="78" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.75" />
      <circle cx="110" cy="110" r="71" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.4" />
      <path d="M110 14L113 24L123 27L113 30L110 40L107 30L97 27L107 24Z" fill="currentColor" fillOpacity="0.85" />
      {/* Left olive branch */}
      <path d="M92 184C54 172 30 140 30 104C30 74 46 48 70 36" stroke="#6E7A52" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M58 164C48 164 42 156 47 149C55 150 60 157 58 164Z" stroke="#6E7A52" strokeWidth="1" fill="#9DA87B" fillOpacity="0.35" />
      <path d="M44 144C34 141 30 132 37 126C45 129 48 137 44 144Z" stroke="#6E7A52" strokeWidth="1" fill="#9DA87B" fillOpacity="0.35" />
      <path d="M35 121C25 116 24 106 32 102C39 106 40 115 35 121Z" stroke="#6E7A52" strokeWidth="1" fill="#9DA87B" fillOpacity="0.35" />
      <path d="M34 97C26 90 27 80 36 78C42 84 41 92 34 97Z" stroke="#6E7A52" strokeWidth="1" fill="#9DA87B" fillOpacity="0.35" />
      {/* Right olive branch */}
      <path d="M128 184C166 172 190 140 190 104C190 74 174 48 150 36" stroke="#6E7A52" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M162 164C172 164 178 156 173 149C165 150 160 157 162 164Z" stroke="#6E7A52" strokeWidth="1" fill="#9DA87B" fillOpacity="0.35" />
      <path d="M176 144C186 141 190 132 183 126C175 129 172 137 176 144Z" stroke="#6E7A52" strokeWidth="1" fill="#9DA87B" fillOpacity="0.35" />
      <path d="M185 121C195 116 196 106 188 102C181 106 180 115 185 121Z" stroke="#6E7A52" strokeWidth="1" fill="#9DA87B" fillOpacity="0.35" />
      <path d="M186 97C194 90 193 80 184 78C178 84 179 92 186 97Z" stroke="#6E7A52" strokeWidth="1" fill="#9DA87B" fillOpacity="0.35" />
      <circle cx="110" cy="188" r="5" stroke="currentColor" strokeWidth="1.1" fill="#FAF7F2" />
      <circle cx="110" cy="188" r="2" fill="currentColor" />
    </svg>

    <div className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#FAF7F2] border border-[#CBB89D] flex items-center justify-center shadow-sm">
      <span className="font-cinzel text-xl sm:text-2xl font-bold tracking-wider text-[#2E1E16]">
        {monogram}
      </span>
    </div>
  </div>
);

/**
 * Heirloom Calla Lily & Cotton Ivory stationery card replacing the couple photo in StorySection
 */
export const StoryStationeryPlaque: React.FC<{
  partner1: string;
  partner2: string;
  monogram: string;
  tagline: string;
  weddingDate: string;
  ceremonyVenue: string;
}> = ({ partner1, partner2, monogram, tagline, weddingDate, ceremonyVenue }) => {
  return (
    <div className="relative mx-auto max-w-md">
      {/* Subtle layered stationery shadow card */}
      <div
        className="absolute inset-0 translate-x-2 translate-y-2 rounded-2xl border border-[#DFD3C3] bg-[#EDE5D7] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative rounded-2xl bg-[#FAF7F2] border border-[#DFD3C3] shadow-lg p-6 sm:p-8 overflow-hidden text-center">
        <div
          className="absolute inset-3 rounded-xl border border-[#CBB89D]/45 pointer-events-none"
          aria-hidden="true"
        />

        {/* Delicate Calla Lily corner flourishes matching the printed invitation */}
        <CallaCornerAccentSVG className="absolute -top-2 -right-2 w-36 h-auto opacity-85 pointer-events-none" />
        <CallaCornerAccentSVG className="absolute -bottom-2 -left-2 w-32 h-auto rotate-180 opacity-80 pointer-events-none" />

        <div className="relative z-10 space-y-5 py-2">
          {/* Intertwined wedding rings & olive sprig */}
          <div className="flex justify-center">
            <svg
              viewBox="0 0 180 72"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-40 h-16 text-[#8C6D3F]"
              aria-hidden="true"
            >
              <path d="M16 42C36 42 52 38 66 36" stroke="#6E7A52" strokeWidth="1" strokeLinecap="round" />
              <path d="M164 42C144 42 128 38 114 36" stroke="#6E7A52" strokeWidth="1" strokeLinecap="round" />
              <path d="M36 40C32 32 37 26 44 29C46 34 42 39 36 40Z" stroke="#6E7A52" strokeWidth="0.9" fill="#9DA87B" fillOpacity="0.35" />
              <path d="M50 38C50 30 57 26 62 31C62 36 56 39 50 38Z" stroke="#6E7A52" strokeWidth="0.9" fill="#9DA87B" fillOpacity="0.35" />
              <path d="M144 40C148 32 143 26 136 29C134 34 138 39 144 40Z" stroke="#6E7A52" strokeWidth="0.9" fill="#9DA87B" fillOpacity="0.35" />
              <path d="M130 38C130 30 123 26 118 31C118 36 124 39 130 38Z" stroke="#6E7A52" strokeWidth="0.9" fill="#9DA87B" fillOpacity="0.35" />
              <circle cx="80" cy="36" r="15" stroke="#8C6D3F" strokeWidth="1.6" />
              <circle cx="80" cy="36" r="11.5" stroke="#8C6D3F" strokeWidth="0.6" strokeOpacity="0.5" />
              <circle cx="100" cy="36" r="15" stroke="#2E1E16" strokeWidth="1.5" />
              <circle cx="100" cy="36" r="11.5" stroke="#2E1E16" strokeWidth="0.6" strokeOpacity="0.45" />
              <path d="M90 8L92.5 14L98 16.5L92.5 19L90 25L87.5 19L82 16.5L87.5 14Z" fill="#8C6D3F" />
            </svg>
          </div>

          <div className="space-y-1">
            <p className="font-sans text-[11px] tracking-[0.22em] text-[#8C6D3F] uppercase font-semibold">
              União Matrimonial
            </p>
            <h3 className="font-script text-4xl sm:text-5xl text-[#2E1E16] leading-tight py-1">
              {partner1} e {partner2}
            </h3>
          </div>

          <StationeryDivider />

          <p className="font-serif italic text-base sm:text-lg text-[#3D281D] leading-relaxed px-2">
            &ldquo;{tagline}&rdquo;
          </p>

          <div className="pt-3 border-t border-[#DFD3C3] space-y-2 text-xs text-[#2E1E16]">
            <div className="flex items-center justify-center gap-2 font-medium">
              <Calendar className="w-3.5 h-3.5 text-[#8C6D3F] shrink-0" />
              <span>{formatWeddingDate(weddingDate)}</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-[#5C4435]">
              <MapPin className="w-3.5 h-3.5 text-[#8C6D3F] shrink-0" />
              <span>{ceremonyVenue}</span>
            </div>
          </div>

          {/* Sculpted Wax Seal Crest in Antique Bronze & Sepia */}
          <div className="pt-2 flex flex-col items-center gap-1.5">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg
                viewBox="0 0 80 80"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full drop-shadow-xs"
                aria-hidden="true"
              >
                <path
                  d="M40 4C46 4 50 7 55 8C60 9 65 11 68 16C71 21 75 24 75 30C75 35 77 40 75 45C73 50 72 56 68 60C64 64 60 69 54 71C48 73 44 76 38 75C32 74 26 73 21 70C16 67 12 62 9 57C6 52 5 46 5 40C5 34 7 28 9 23C11 18 15 13 20 10C25 7 33 4 40 4Z"
                  fill="#2E1E16"
                  stroke="#CBB89D"
                  strokeWidth="1.2"
                />
                <circle cx="40" cy="40" r="24" stroke="#D6B88D" strokeWidth="0.9" strokeOpacity="0.65" />
                <circle cx="40" cy="40" r="20" stroke="#D6B88D" strokeWidth="0.5" strokeOpacity="0.4" />
              </svg>
              <span className="relative z-10 font-cinzel text-xs font-bold text-[#FAF7F2] tracking-wider">
                {monogram}
              </span>
            </div>
            <span className="text-[11px] font-serif italic text-[#6B5446]">
              Com carinho e gratidão pela sua presença
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Architectural floral garden pavilion illustration in warm ivory & espresso ink
 */
export const VenueStationeryShowcase: React.FC<{
  ceremonyVenue: string;
  ceremonyAddress: string;
  ceremonyTime: string;
  receptionTime: string;
  dressCode: string;
}> = ({ ceremonyVenue, ceremonyAddress, ceremonyTime, receptionTime, dressCode }) => {
  return (
    <div className="mb-12 rounded-2xl bg-[#FAF7F2] text-[#2E1E16] border border-[#DFD3C3] shadow-md overflow-hidden relative">
      {/* Decorative hairline inner border & Calla corners */}
      <div
        className="absolute inset-3 rounded-xl border border-[#DFD3C3]/80 pointer-events-none"
        aria-hidden="true"
      />
      <CallaCornerAccentSVG className="hidden sm:block absolute -top-2 -right-2 w-40 h-auto opacity-80 pointer-events-none" />
      <CallaCornerAccentSVG className="hidden sm:block absolute -bottom-2 -left-2 w-36 h-auto rotate-180 opacity-75 pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 p-6 sm:p-10">
        {/* Left: Detailed Architectural Garden Gazebo Line Engraving */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <svg
            viewBox="0 0 360 220"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full max-w-sm h-auto text-[#2E1E16]"
            aria-hidden="true"
          >
            <ellipse cx="180" cy="128" rx="138" ry="82" fill="#E9DFCE" fillOpacity="0.45" />
            <circle cx="180" cy="24" r="2.5" fill="#8C6D3F" />

            {/* Garden Arch / Gazebo Dome */}
            <path d="M95 96C95 54 133 32 180 32C227 32 265 54 265 96" stroke="#2E1E16" strokeWidth="1.5" />
            <path d="M107 96C107 62 139 43 180 43C221 43 253 62 253 96" stroke="#8C6D3F" strokeWidth="0.9" strokeOpacity="0.7" />
            <path d="M114 96C140 112 220 112 246 96" stroke="#6E7A52" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.8" />
            <line x1="180" y1="43" x2="180" y2="66" stroke="#8C6D3F" strokeWidth="0.9" />
            <circle cx="180" cy="70" r="4" stroke="#8C6D3F" strokeWidth="1" fill="#F2DFCE" />

            {/* Classical Pillars */}
            <line x1="102" y1="96" x2="102" y2="184" stroke="#2E1E16" strokeWidth="1.4" />
            <line x1="112" y1="96" x2="112" y2="184" stroke="#2E1E16" strokeWidth="0.8" strokeOpacity="0.55" />
            <line x1="258" y1="96" x2="258" y2="184" stroke="#2E1E16" strokeWidth="1.4" />
            <line x1="248" y1="96" x2="248" y2="184" stroke="#2E1E16" strokeWidth="0.8" strokeOpacity="0.55" />

            {/* Inner Romantic Archway */}
            <path
              d="M138 184V130C138 106 157 88 180 88C203 88 222 106 222 130V184"
              stroke="#2E1E16"
              strokeWidth="1.1"
              strokeOpacity="0.75"
            />
            <circle cx="172" cy="138" r="11" stroke="#8C6D3F" strokeWidth="1.2" />
            <circle cx="188" cy="138" r="11" stroke="#6E7A52" strokeWidth="1.2" />

            {/* Olive Climbers & Foliage */}
            <path d="M84 184C82 146 86 118 98 96" stroke="#6E7A52" strokeWidth="1.1" />
            <path d="M276 184C278 146 274 118 262 96" stroke="#6E7A52" strokeWidth="1.1" />
            <circle cx="98" cy="98" r="4.5" fill="#F2DFCE" stroke="#8C6D3F" strokeWidth="0.9" />
            <circle cx="262" cy="98" r="4.5" fill="#F2DFCE" stroke="#8C6D3F" strokeWidth="0.9" />
            <circle cx="180" cy="32" r="4.5" fill="#F2DFCE" stroke="#8C6D3F" strokeWidth="0.9" />
            <path d="M72 174C60 166 58 154 68 149C76 155 77 166 72 174Z" stroke="#6E7A52" strokeWidth="0.9" fill="#9DA87B" fillOpacity="0.45" />
            <path d="M288 174C300 166 302 154 292 149C284 155 283 166 288 174Z" stroke="#6E7A52" strokeWidth="0.9" fill="#9DA87B" fillOpacity="0.45" />

            {/* Terraced Steps Base */}
            <line x1="68" y1="184" x2="292" y2="184" stroke="#2E1E16" strokeWidth="1.3" />
            <line x1="56" y1="191" x2="304" y2="191" stroke="#2E1E16" strokeWidth="0.9" strokeOpacity="0.6" />
            <line x1="44" y1="198" x2="316" y2="198" stroke="#2E1E16" strokeWidth="0.6" strokeOpacity="0.35" />
          </svg>
        </div>

        {/* Right: Structured Editorial Venue & Schedule Summary */}
        <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
          <div className="space-y-1.5">
            <p className="font-sans text-[11px] tracking-[0.22em] text-[#8C6D3F] uppercase font-semibold">
              Espaço da Celebração
            </p>
            <h3 className="font-serif text-3xl sm:text-4xl font-bold text-[#2E1E16] leading-tight [text-wrap:balance]">
              {ceremonyVenue}
            </h3>
            <p className="text-sm text-[#5C4435] flex items-center justify-center lg:justify-start gap-2 pt-1">
              <MapPin className="w-4 h-4 text-[#8C6D3F] shrink-0" />
              <span>{ceremonyAddress}</span>
            </p>
          </div>

          <div className="h-px bg-gradient-to-r from-[#DFD3C3] via-[#DFD3C3] to-transparent" />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1 text-left">
            <div className="bg-[#FFFDF9] border border-[#DFD3C3] rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8C6D3F]">
                <Clock className="w-3.5 h-3.5" />
                <span>Cerimônia</span>
              </div>
              <p className="font-serif text-xl font-bold text-[#2E1E16] mt-1 tabular-nums">{ceremonyTime}</p>
              <p className="text-[11px] text-[#6B5446] mt-0.5">Chegada sugerida 20 min antes</p>
            </div>

            <div className="bg-[#FFFDF9] border border-[#DFD3C3] rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8C6D3F]">
                <Clock className="w-3.5 h-3.5" />
                <span>Recepção</span>
              </div>
              <p className="font-serif text-xl font-bold text-[#2E1E16] mt-1 tabular-nums">{receptionTime}</p>
              <p className="text-[11px] text-[#6B5446] mt-0.5">Coquetel, jantar &amp; música</p>
            </div>

            <div className="bg-[#FFFDF9] border border-[#DFD3C3] rounded-xl p-3.5">
              <div className="text-xs font-semibold text-[#8C6D3F]">Traje Sugerido</div>
              <p className="font-serif text-base font-bold text-[#2E1E16] mt-1 leading-snug">{dressCode}</p>
              <p className="text-[11px] text-[#6B5446] mt-0.5">Veja cores reservadas abaixo</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
