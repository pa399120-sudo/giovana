import React, { useState, useEffect } from 'react';
import { getWeddingTargetTimestamp, formatWeddingDate } from '../../utils/dateUtils';
import { Calendar } from 'lucide-react';
import { StationeryDivider } from './CallaLilyArtwork';

interface CountdownTimerProps {
  targetDate?: string;
  ceremonyTime?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ targetDate, ceremonyTime }) => {
  const calculateTimeLeft = (): TimeLeft => {
    const targetTimestamp = getWeddingTargetTimestamp(targetDate, ceremonyTime);
    const now = Date.now();
    const difference = targetTimestamp - now;

    if (isNaN(difference) || difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
    }

    const totalSeconds = Math.floor(difference / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
      days,
      hours,
      minutes,
      seconds,
      isPast: false,
    };
  };

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft());

  useEffect(() => {
    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, ceremonyTime]);

  return (
    <div className="w-full max-w-2xl mx-auto -mt-10 sm:-mt-12 relative z-20 px-4">
      <div className="bg-[#FAF7F2] rounded-2xl p-6 sm:p-8 shadow-[0_18px_40px_-15px_rgba(46,30,22,0.14)] border border-[#DFD3C3] text-center">
        {/* Header Ribbon */}
        <p className="text-[11px] font-semibold text-[#8C6D3F] tracking-[0.2em] uppercase mb-2">
          {timeLeft.isPast ? 'O Grande Dia Chegou!' : 'Contagem Regressiva Para o Grande Dia'}
        </p>
        <StationeryDivider className="mb-5" />

        {/* 4 Counter Units */}
        <div className="grid grid-cols-4 gap-2 sm:gap-4 font-serif">
          <div className="bg-[#FFFDF9] border border-[#DFD3C3] rounded-xl p-3 sm:p-4 text-center shadow-2xs">
            <span className="text-2xl sm:text-4xl font-bold text-[#2E1E16] block tabular-nums tracking-tight">
              {String(timeLeft.days).padStart(2, '0')}
            </span>
            <span className="text-[11px] font-sans font-medium text-[#7C6555] uppercase tracking-wider mt-1 block">
              Dias
            </span>
          </div>

          <div className="bg-[#FFFDF9] border border-[#DFD3C3] rounded-xl p-3 sm:p-4 text-center shadow-2xs">
            <span className="text-2xl sm:text-4xl font-bold text-[#2E1E16] block tabular-nums tracking-tight">
              {String(timeLeft.hours).padStart(2, '0')}
            </span>
            <span className="text-[11px] font-sans font-medium text-[#7C6555] uppercase tracking-wider mt-1 block">
              Horas
            </span>
          </div>

          <div className="bg-[#FFFDF9] border border-[#DFD3C3] rounded-xl p-3 sm:p-4 text-center shadow-2xs">
            <span className="text-2xl sm:text-4xl font-bold text-[#2E1E16] block tabular-nums tracking-tight">
              {String(timeLeft.minutes).padStart(2, '0')}
            </span>
            <span className="text-[11px] font-sans font-medium text-[#7C6555] uppercase tracking-wider mt-1 block">
              Minutos
            </span>
          </div>

          <div className="bg-[#FFFDF9] border border-[#DFD3C3] rounded-xl p-3 sm:p-4 text-center shadow-2xs">
            <span className="text-2xl sm:text-4xl font-bold text-[#6E7A52] block tabular-nums tracking-tight">
              {String(timeLeft.seconds).padStart(2, '0')}
            </span>
            <span className="text-[11px] font-sans font-medium text-[#7C6555] uppercase tracking-wider mt-1 block">
              Segundos
            </span>
          </div>
        </div>

        {/* Target Date confirmation */}
        <div className="mt-4 pt-3 border-t border-[#DFD3C3]/80 flex items-center justify-center gap-2 text-[11px] text-[#3D281D] font-medium">
          <Calendar className="w-3.5 h-3.5 text-[#8C6D3F]" />
          <span>
            Celebração marcada para{' '}
            <strong>{formatWeddingDate(targetDate, 'with-time', ceremonyTime)}</strong>
          </span>
        </div>

        <p className="text-xs text-[#6B5446] mt-2 italic font-serif">
          &ldquo;O amor é paciente, o amor é bondoso. Tudo sofre, tudo crê, tudo espera, tudo suporta.&rdquo;
        </p>
      </div>
    </div>
  );
};
