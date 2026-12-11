import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

const LittleTraditions: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.14,
      },
    },
  };

  const portraitVariants = {
    hidden: prefersReducedMotion ? { opacity: 1 } : { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: prefersReducedMotion ? 0 : 0.9,
        ease: EDITORIAL_EASE,
      },
    },
  };

  const editorialVariants = {
    hidden: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0 : 0.85,
        ease: EDITORIAL_EASE,
      },
    },
  };

  return (
    <section
      aria-labelledby="little-traditions-heading"
      className="relative w-full bg-[#F9F5EE] text-[#0D0B0A] py-14 sm:py-20 lg:py-24 overflow-hidden"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-10 xl:px-14">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={containerVariants}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[42fr_25fr_33fr] gap-y-10 md:gap-x-6 md:gap-y-12 lg:gap-0 items-center"
        >
          {/* Left Column (Desktop ~42%) — Girl Portrait */}
          <motion.figure
            variants={portraitVariants}
            className="order-1 lg:order-1 m-0 w-full"
          >
            <div className="relative w-full aspect-[4/5] lg:aspect-auto lg:h-[560px] xl:h-[640px] 2xl:h-[700px] overflow-hidden bg-[#F4EDE0]">
              <img
                src="/kids_campaign_girl.png"
                alt="Young Indian girl wearing a handcrafted TANVO Odisha handloom silk lehenga with traditional Sambalpuri motifs"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-[50%_24%] block"
              />
            </div>
          </motion.figure>

          {/* Centre Column (Desktop ~25%) — Editorial Typography */}
          <motion.div
            variants={editorialVariants}
            className="order-2 md:order-3 md:col-span-2 lg:order-2 lg:col-span-1 flex flex-col items-center justify-center text-center px-3 sm:px-8 md:max-w-lg md:mx-auto lg:max-w-none lg:mx-0 lg:px-5 xl:px-8 2xl:px-11 py-2 md:py-4 lg:py-8"
          >
            {/* Subtle vertical muted-gold accent */}
            <div
              aria-hidden="true"
              className="w-[1px] h-8 lg:h-10 bg-[#C9A84C]/65 mb-5"
            />

            <span className="font-['Cinzel','Montserrat',sans-serif] text-[10px] sm:text-[11px] tracking-[0.35em] uppercase text-[#8E6F28] font-medium mb-3.5 block">
              TANVO PRESENTS
            </span>

            <h2
              id="little-traditions-heading"
              className="font-['Cormorant_Garamond','Playfair_Display',serif] font-normal text-[40px] sm:text-[46px] lg:text-[36px] xl:text-[46px] 2xl:text-[52px] leading-[1.06] tracking-[-0.01em] text-[#0D0B0A]"
            >
              Little
              <span className="block italic font-light">Traditions</span>
            </h2>

            {/* Restrained muted-gold horizontal rule */}
            <div
              aria-hidden="true"
              className="w-10 h-[1px] bg-[#C9A84C]/65 my-5 lg:my-6"
            />

            <p className="font-['Raleway','Inter',sans-serif] text-[14px] sm:text-[15px] lg:text-[13px] xl:text-[14px] leading-[1.85] text-[#0D0B0A]/75 font-light max-w-[360px] lg:max-w-[260px] xl:max-w-[300px] mb-8">
              Some traditions are too beautiful to wait for adulthood. Thoughtfully handcrafted for little boys and girls, every piece celebrates festivals, family, and the timeless elegance of Indian heritage.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col items-center gap-4">
              <Link
                to="/shop?category=Kids+Collection"
                className="inline-flex items-center justify-center min-h-[44px] px-7 lg:px-5 xl:px-7 py-3 bg-[#780000] text-[#F9F5EE] hover:bg-[#0D0B0A] transition-colors duration-300 font-sans text-[11px] font-medium uppercase tracking-[0.18em] xl:tracking-[0.22em] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#780000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F9F5EE]"
              >
                Explore Collection
              </Link>

              <Link
                to="/shop"
                className="group inline-flex items-center gap-2 min-h-[36px] py-1 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#0D0B0A]/75 hover:text-[#780000] border-b border-[#C9A84C]/55 hover:border-[#780000] transition-colors duration-300 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#780000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F9F5EE]"
              >
                <span>View Family Collection</span>
                <ArrowRight
                  size={13}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </motion.div>

          {/* Right Column (Desktop ~33%) — Boy Portrait */}
          <motion.figure
            variants={portraitVariants}
            className="order-3 md:order-2 lg:order-3 m-0 w-full lg:self-center"
          >
            <div className="relative w-full aspect-[4/5] lg:aspect-auto lg:h-[500px] xl:h-[580px] 2xl:h-[630px] overflow-hidden bg-[#F4EDE0]">
              <img
                src="/kids_campaign_boy.png"
                alt="Young Indian boy wearing a handcrafted TANVO Odisha handloom kurta and traditional attire"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-[48%_22%] block"
              />
            </div>
          </motion.figure>
        </motion.div>
      </div>
    </section>
  );
};

export default LittleTraditions;
