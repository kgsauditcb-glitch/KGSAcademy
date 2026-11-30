'use client';

import { useEffect, useState, type ReactNode } from 'react';

export interface HeroSlide {
  key: string;
  title: string;
  subtitle?: string;
  content: ReactNode;
}

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);

  const slide = slides[index];

  return (
    <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur">
      <div key={slide.key} className="animate-[fadeIn_.4s_ease]">
        <h3 className="font-bold">{slide.title}</h3>
        {slide.subtitle && (
          <p className="mt-0.5 text-xs text-white/60">{slide.subtitle}</p>
        )}
        <div className="mt-4 text-sm">{slide.content}</div>
      </div>
      {slides.length > 1 && (
        <div className="mt-5 flex items-center gap-2">
          {slides.map((s, i) => (
            <button
              key={s.key}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? 'w-6 bg-orange-400' : 'w-1.5 bg-white/30 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
