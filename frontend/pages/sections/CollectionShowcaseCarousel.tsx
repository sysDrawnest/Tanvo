import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';

interface CollectionCard {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  to: string;
  imageSrc: string;
  imageAlt: string;
  objectPosition: string;
}

const COLLECTION_CARDS: CollectionCard[] = [
  {
    id: 'modern-muse',
    eyebrow: "WOMEN'S COLLECTION",
    title: 'The Modern Muse',
    subtitle: 'Where ancestral handloom weaving meets contemporary silhouette.',
    ctaLabel: 'Explore Collection',
    to: '/shop?style=Modern,Designer',
    imageSrc: '/IMG202606240805.jpeg',
    imageAlt: 'TANVO Modern Muse — Women’s Handloom Collection',
    objectPosition: 'object-[center_30%]',
  },
  {
    id: 'mens-traditional',
    eyebrow: "MEN'S COLLECTION",
    title: "Men's Traditional",
    subtitle: 'Handcrafted heritage weaves tailored for timeless ceremonial grace.',
    ctaLabel: 'Shop Now',
    to: '/shop?sort=-createdAt',
    imageSrc: '/Mens Collection Banner.png',
    imageAlt: 'TANVO Men’s Traditional Handloom Collection',
    objectPosition: 'object-[70%_20%]',
  },
];

const CollectionShowcaseCarousel: React.FC = () => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const interactionTimeoutRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll <= 0) return;

    const progress = scrollLeft / maxScroll;
    const index = progress >= 0.5 ? 1 : 0;
    setActiveIndex(index);
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  const scrollToSlide = useCallback(
    (index: number) => {
      const container = scrollContainerRef.current;
      if (!container) return;

      const clampedIndex = Math.max(0, Math.min(index, COLLECTION_CARDS.length - 1));
      const targetScrollLeft =
        clampedIndex === 0 ? 0 : container.scrollWidth - container.clientWidth;

      container.scrollTo({
        left: targetScrollLeft,
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
      setActiveIndex(clampedIndex);
    },
    [shouldReduceMotion]
  );

  // Auto-swipe on mobile only; pauses on user interaction, manual pause, or reduced motion
  useEffect(() => {
    if (isPaused || isInteracting || shouldReduceMotion) return;

    const mediaQuery = window.matchMedia('(max-width: 767px)');
    if (!mediaQuery.matches) return;

    const intervalId = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % COLLECTION_CARDS.length;
        scrollToSlide(next);
        return next;
      });
    }, 4500);

    return () => window.clearInterval(intervalId);
  }, [isPaused, isInteracting, shouldReduceMotion, scrollToSlide]);

  useEffect(() => {
    return () => {
      if (interactionTimeoutRef.current) {
        window.clearTimeout(interactionTimeoutRef.current);
      }
    };
  }, []);

  const handleInteractionStart = () => {
    if (interactionTimeoutRef.current) {
      window.clearTimeout(interactionTimeoutRef.current);
    }
    setIsInteracting(true);
  };

  const handleInteractionEnd = () => {
    if (interactionTimeoutRef.current) {
      window.clearTimeout(interactionTimeoutRef.current);
    }
    interactionTimeoutRef.current = window.setTimeout(() => {
      setIsInteracting(false);
    }, 3000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToSlide(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToSlide(activeIndex - 1);
    }
  };

  const formattedCounter = `${String(activeIndex + 1).padStart(2, '0')} / ${String(
    COLLECTION_CARDS.length
  ).padStart(2, '0')}`;

  return (
    <section
      aria-label="Featured Collections"
      className="w-full bg-[#F9F5EE] py-12 sm:py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex items-end justify-between mb-6 sm:mb-8 lg:mb-10">
          <div>
            <span className="block font-sans text-[10px] sm:text-[11px] tracking-[0.35em] uppercase text-[#780000] font-medium mb-1.5">
              CURATED EDITIONS
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#0D0B0A] font-normal tracking-tight">
              Signature Collections
            </h2>
          </div>

          {/* Mobile Controls & Counter */}
          <div className="flex items-center gap-3 md:hidden">
            <span
              aria-live="polite"
              className="font-sans text-[11px] tracking-[0.2em] text-[#0D0B0A]/75 font-medium"
            >
              {formattedCounter}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? 'Resume auto-swipe' : 'Pause auto-swipe'}
                aria-pressed={isPaused}
                className="w-8 h-8 flex items-center justify-center border border-[#0D0B0A]/20 text-[#0D0B0A] text-[10px] transition-colors hover:border-[#C9A84C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
              >
                {isPaused ? '▶' : '❚❚'}
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous collection"
                className="w-8 h-8 flex items-center justify-center border border-[#0D0B0A]/20 text-[#0D0B0A] disabled:opacity-30 transition-colors hover:border-[#C9A84C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
              >
                &larr;
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex + 1)}
                disabled={activeIndex === COLLECTION_CARDS.length - 1}
                aria-label="Next collection"
                className="w-8 h-8 flex items-center justify-center border border-[#0D0B0A]/20 text-[#0D0B0A] disabled:opacity-30 transition-colors hover:border-[#C9A84C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
              >
                &rarr;
              </button>
            </div>
          </div>
        </div>

        {/* Mobile: Horizontal Scroll-Snap Carousel | Desktop: Balanced Two-Column Editorial Grid */}
        <div
          ref={scrollContainerRef}
          onKeyDown={handleKeyDown}
          onTouchStart={handleInteractionStart}
          onTouchEnd={handleInteractionEnd}
          onPointerDown={handleInteractionStart}
          onPointerUp={handleInteractionEnd}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Women's and Men's Collections"
          className="flex md:grid md:grid-cols-2 gap-4 sm:gap-6 lg:gap-10 overflow-x-auto md:overflow-visible snap-x snap-mandatory scroll-smooth pb-2 md:pb-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {COLLECTION_CARDS.map((card) => (
            <Link
              key={card.id}
              to={card.to}
              className="group relative flex-shrink-0 w-[88vw] sm:w-[72vw] md:w-full snap-start block overflow-hidden bg-[#0D0B0A] aspect-[4/5]"
            >
              <img
                src={card.imageSrc}
                alt={card.imageAlt}
                loading="lazy"
                className={`w-full h-full object-cover ${card.objectPosition} ${
                  shouldReduceMotion
                    ? ''
                    : 'transition-transform duration-700 ease-out md:group-hover:scale-[1.03]'
                }`}
              />

              {/* Subtle bottom gradient for text readability */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#0D0B0A]/85 via-[#0D0B0A]/30 to-transparent"
              />

              {/* Minimal Editorial Overlay */}
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10 flex flex-col items-start text-left">
                <span className="font-sans text-[10px] sm:text-[11px] tracking-[0.32em] uppercase text-[#C9A84C] font-medium mb-2">
                  {card.eyebrow}
                </span>

                <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#F9F5EE] font-normal leading-tight mb-2">
                  {card.title}
                </h3>

                <p className="font-sans text-xs sm:text-sm text-[#F9F5EE]/85 font-light leading-relaxed max-w-sm mb-5">
                  {card.subtitle}
                </p>

                <span className="inline-flex items-center gap-2 font-sans text-[11px] tracking-[0.22em] uppercase text-[#F9F5EE] border-b border-[#C9A84C]/70 pb-1 transition-colors duration-300 group-hover:text-[#C9A84C] group-hover:border-[#C9A84C]">
                  <span>{card.ctaLabel}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-300 group-hover:translate-x-1"
                  >
                    &rarr;
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile Progress Indicator */}
        <div className="mt-5 flex items-center gap-2 md:hidden" aria-hidden="true">
          {COLLECTION_CARDS.map((card, index) => (
            <button
              key={card.id}
              type="button"
              tabIndex={-1}
              onClick={() => scrollToSlide(index)}
              className={`h-[2px] transition-all duration-300 ${
                activeIndex === index
                  ? 'w-10 bg-[#780000]'
                  : 'w-5 bg-[#0D0B0A]/20'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default CollectionShowcaseCarousel;
