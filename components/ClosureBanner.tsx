'use client';

import React, { useState, useEffect } from 'react';

/**
 * Site-wide closure banner, rendered in RootLayout.
 *
 * To announce a future closure, edit CLOSURE below only:
 *  - `periods`: the days we're closed, as [start, end) in Central time.
 *  - The banner shows until the end of the last period, then hides itself.
 * Always include the explicit UTC offset (-06:00 CST / -05:00 CDT) so the
 * cutoff doesn't drift with the visitor's own timezone.
 */
const CLOSURE = {
  icon: '🎄',
  iconLabel: 'holiday',
  periods: [
    { start: '2026-12-23T00:00:00-06:00', end: '2026-12-26T00:00:00-06:00' },
    { start: '2026-12-30T00:00:00-06:00', end: '2027-01-02T00:00:00-06:00' },
  ],
  announcements: [
    {
      flag: '🇺🇸',
      headingUpcoming: 'Holiday closures',
      headingClosed: 'We\u2019re closed for the holidays',
      details: 'Closed Dec 23–25 & Dec 30–Jan 1',
      note: 'Open as usual Dec 26–29',
      tagline: 'Reopening Saturday, Jan 2. Happy holidays!',
    },
    {
      flag: '🇲🇽',
      headingUpcoming: 'Cierres por las fiestas',
      headingClosed: 'Cerrado por las fiestas',
      details: 'Cerrado 23–25 de dic. y 30 de dic.–1 de ene.',
      note: 'Abierto como siempre del 26 al 29 de dic.',
      tagline: 'Reabrimos el sábado 2 de enero. ¡Felices fiestas!',
    },
    {
      flag: '🇰🇷',
      headingUpcoming: '연말 휴무 안내',
      headingClosed: '현재 연말 휴무 중입니다',
      details: '12월 23일–25일, 12월 30일–1월 1일 휴무',
      note: '12월 26일–29일은 정상 영업합니다',
      tagline: '1월 2일(토)에 다시 문을 엽니다. 행복한 연말 보내세요!',
    },
  ],
};

export const ClosureBanner = () => {
  const [mounted, setMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isDismissed, setIsDismissed] = useState(false);

  // Only render after mounting on the client so the banner's time-sensitive
  // visibility is never baked into the prerendered/static HTML (which would
  // cause a stale flash on load). See git history (25797de) for that bug.
  useEffect(() => {
    setMounted(true);
  }, []);

  const now = new Date();
  const periods = CLOSURE.periods.map((p) => ({
    start: new Date(p.start),
    end: new Date(p.end),
  }));
  const lastEnd = periods.reduce(
    (max, p) => (p.end > max ? p.end : max),
    periods[0].end
  );

  const isActive = now < lastEnd;

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => setIsDismissed(true), 300);
  };

  if (!mounted || !isActive || isDismissed) return null;

  const isCurrentlyClosed = periods.some((p) => now >= p.start && now < p.end);

  return (
    <div
      role="region"
      aria-label="Closure announcement"
      className={`relative overflow-hidden bg-gradient-to-r from-red-1001 via-red-800 to-red-1001 text-white transition-all duration-300 ease-in-out ${
        isVisible ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'
      }`}
    >
      <div className="mx-auto max-w-5xl px-4 py-5 sm:py-6">
        {/* Dismiss button */}
        <div className="flex justify-end mb-3">
          <button
            onClick={handleDismiss}
            className="rounded-full p-1.5 hover:bg-white/20 transition-colors"
            aria-label="Dismiss banner"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="text-center mb-4">
          <span className="text-3xl sm:text-4xl" role="img" aria-label={CLOSURE.iconLabel}>
            {CLOSURE.icon}
          </span>
        </div>

        {/* Language cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {CLOSURE.announcements.map((a) => (
            <div
              key={a.flag}
              className="bg-white/15 backdrop-blur-sm rounded-xl px-4 py-4 text-center border border-white/20"
            >
              <span className="text-3xl sm:text-4xl block mb-2">{a.flag}</span>
              <p className="font-bold text-sm sm:text-base leading-snug mb-1.5">
                {isCurrentlyClosed ? a.headingClosed : a.headingUpcoming}
              </p>
              <p className="text-xs sm:text-sm text-red-100 leading-snug">{a.details}</p>
              <p className="text-xs sm:text-sm text-red-100 leading-snug mt-1">{a.note}</p>
              <p className="text-xs sm:text-sm text-red-100 leading-snug mt-1 italic">
                {a.tagline}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ClosureBanner;
