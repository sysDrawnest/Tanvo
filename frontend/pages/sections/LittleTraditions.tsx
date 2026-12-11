import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Campaign photograph path for "The Little Heirlooms" (Little Traditions).
 * Replace this file in `frontend/public/` with the final TANVO campaign photograph
 * featuring both the young Indian boy and girl in the Odisha heritage courtyard.
 */
const CAMPAIGN_IMAGE_DESKTOP_SRC = '/kids-little-heirlooms-campaign.jpg';
const CAMPAIGN_IMAGE_MOBILE_SRC = '/kids-little-heirlooms-campaign%20mobile%20.png';

const LittleTraditions: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [imageError, setImageError] = useState(false);

  const imageVariants = {
    hidden: shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.02 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: shouldReduceMotion ? 0 : 1.1,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  const panelVariants = {
    hidden: shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.9,
        delay: shouldReduceMotion ? 0 : 0.2,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  return (
    <section
      aria-labelledby="little-traditions-heading"
      className="w-full bg-[#F9F5EE] py-8 sm:py-12 lg:py-28 px-4 sm:px-6 lg:px-10"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="relative">
          {/* Dominant Large-Format Editorial Campaign Photograph */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={imageVariants}
            className="relative w-full aspect-[3/4] sm:aspect-[4/3] lg:aspect-[16/9] overflow-hidden bg-[#F4EDE0]"
          >
            {!imageError ? (
              <picture className="block w-full h-full">
                <source media="(min-width: 1024px)" srcSet={CAMPAIGN_IMAGE_DESKTOP_SRC} />
                <img
                  src={CAMPAIGN_IMAGE_MOBILE_SRC}
                  alt="The Little Heirlooms — A young Indian girl in a traditional Sambalpuri silk lehenga and a young Indian boy in a handcrafted kurta-dhoti ensemble walking together in an Odisha heritage palace courtyard"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover object-center"
                />
              </picture>
            ) : (
              /* Clearly identifiable temporary campaign placeholder */
              <div
                role="img"
                aria-label="Temporary campaign photograph placeholder for The Little Heirlooms"
                className="w-full h-full flex flex-col items-center justify-center text-center px-6 py-10 bg-gradient-to-br from-[#F4EDE0] via-[#EDE3D2] to-[#E5D7C3] border border-[#C9A84C]/25"
              >
                <span className="font-sans text-[10px] sm:text-[11px] tracking-[0.35em] uppercase text-[#7A6A58] mb-3">
                  Campaign Photograph Placeholder
                </span>
                <p className="font-serif text-xl sm:text-2xl lg:text-3xl text-[#0D0B0A] font-normal mb-2">
                  The Little Heirlooms
                </p>
                <p className="font-sans text-xs sm:text-sm text-[#595550] max-w-md leading-relaxed">
                  16:9 editorial campaign frame — Young Indian boy &amp; girl in Odisha handloom attire, heritage palace courtyard.
                </p>
                <span className="mt-4 font-sans text-[10px] tracking-[0.2em] uppercase text-[#7A6A58]/80">
                  Replace {CAMPAIGN_IMAGE_DESKTOP_SRC}
                </span>
              </div>
            )}

            {/* Subtle editorial vignette to ground the lower-right panel */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0B0A]/20 via-transparent to-transparent"
            />
          </motion.div>

          {/* Editorial Ivory Text Panel — Compact overlay on mobile, lower-right overlay on desktop */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={panelVariants}
            className="absolute z-10 bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-[380px] lg:left-auto lg:bottom-8 lg:right-8 xl:bottom-12 xl:right-12 lg:max-w-[440px] bg-[#F9F5EE]/95 backdrop-blur-[2px] lg:bg-[#F9F5EE] border border-[#C9A84C]/25 shadow-[0_12px_32px_rgba(13,11,10,0.12)] lg:shadow-[0_20px_50px_rgba(13,11,10,0.08)] p-4 sm:p-5 lg:p-10"
          >
            <span className="block font-sans text-[9px] sm:text-[10px] lg:text-[11px] tracking-[0.3em] lg:tracking-[0.35em] uppercase text-[#7A6A58] font-medium mb-1.5 lg:mb-3">
              TANVO PRESENTS
            </span>

            <h2
              id="little-traditions-heading"
              className="font-serif text-2xl sm:text-[28px] lg:text-[42px] text-[#0D0B0A] font-normal leading-[1.12] tracking-[-0.01em] mb-2 lg:mb-4"
            >
              Little Traditions
            </h2>

            <div className="hidden lg:block w-10 h-[1px] bg-[#C9A84C]/60 mb-5" />

            {/* Concise mobile description */}
            <p className="lg:hidden font-sans text-[11px] sm:text-xs text-[#595550] leading-[1.55] font-normal mb-3.5">
              Handcrafted for little boys and girls, celebrating festivals, family, and timeless Indian heritage.
            </p>

            {/* Full desktop description */}
            <p className="hidden lg:block font-sans text-sm text-[#595550] leading-[1.75] font-normal mb-7">
              Some traditions are too beautiful to wait for adulthood. Thoughtfully handcrafted for little boys and girls, every piece celebrates festivals, family, and the timeless elegance of Indian heritage.
            </p>

            <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
              {/* Primary CTA: Understated, editorial */}
              <Link
                to="/shop?category=Kids+Collection"
                className="group inline-flex items-center gap-2 bg-[#0D0B0A] text-[#F9F5EE] px-4 py-2 lg:px-6 lg:py-3 font-sans text-[10px] lg:text-[11px] tracking-[0.2em] lg:tracking-[0.22em] uppercase font-medium transition-colors duration-300 hover:bg-[#B5502B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
              >
                <span>Explore Collection</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 group-hover:translate-x-1"
                >
                  &rarr;
                </span>
              </Link>

              {/* Secondary CTA (desktop only to keep mobile compact) */}
              <Link
                to="/shop"
                className="hidden lg:inline-block font-sans text-[11px] tracking-[0.2em] uppercase text-[#595550] hover:text-[#0D0B0A] border-b border-[#7A6A58]/40 hover:border-[#0D0B0A] pb-0.5 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
              >
                View Family Collection
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default LittleTraditions;
