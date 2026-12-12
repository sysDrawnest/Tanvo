import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Star,
  Volume2,
  VolumeX,
  X,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import API from '../../services/api';

interface LinkedProduct {
  _id: string;
  name: string;
  slug?: string;
  images?: Array<{ url: string }>;
  price?: number;
  category?: string;
}

interface StorefrontStory {
  _id: string;
  contentType: 'video' | 'image' | 'review';
  source: 'instagram' | 'whatsapp' | 'admin' | 'website';
  customerName: string;
  instagramHandle?: string;
  caption: string;
  mediaUrl: string;
  thumbnailUrl: string;
  product?: LinkedProduct | null;
  rating?: number | null;
  isVerifiedPurchase?: boolean;
  isFeatured?: boolean;
}

const DEV_PREVIEW_STORIES: StorefrontStory[] = [
  {
    _id: 'preview-video-1',
    contentType: 'video',
    source: 'whatsapp',
    customerName: 'Ananya M.',
    instagramHandle: 'ananya.drapes',
    caption: 'Wearing the Sambalpuri silk drape for my sister’s sangeet in Bhubaneswar.',
    mediaUrl: '/Woman_wearing_silk_saree_2K_202607111256.jpeg',
    thumbnailUrl: '/Woman_wearing_silk_saree_2K_202607111256.jpeg',
    product: { _id: 'preview', name: 'Royal Sambalpuri Silk Saree' },
  },
  {
    _id: 'preview-image-1',
    contentType: 'image',
    source: 'instagram',
    customerName: 'Rohan & Meera',
    instagramHandle: 'meera.handloom',
    caption: 'Festive morning in our handwoven Odisha weaves.',
    mediaUrl: '/Man wearing handloom kurta.jpeg',
    thumbnailUrl: '/Man wearing handloom kurta.jpeg',
    product: { _id: 'preview', name: 'Handloom Silk Kurta' },
  },
  {
    _id: 'preview-review-1',
    contentType: 'review',
    source: 'website',
    customerName: 'Priya Patnaik',
    caption: 'The zari border and handspun silk texture feel heirloom-worthy. Received so many compliments.',
    mediaUrl: '/Sambalpuri saree.png',
    thumbnailUrl: '/Sambalpuri saree.png',
    rating: 5,
    isVerifiedPurchase: true,
    product: { _id: 'preview', name: 'Heritage Ikat Silk Saree' },
  },
  {
    _id: 'preview-image-2',
    contentType: 'image',
    source: 'admin',
    customerName: 'Kavita S.',
    instagramHandle: 'kavita.stories',
    caption: 'Timeless craftsmanship that feels effortless all day.',
    mediaUrl: '/Woman wearing saree in office.jpeg',
    thumbnailUrl: '/Woman wearing saree in office.jpeg',
    product: { _id: 'preview', name: 'Tussar Handloom Saree' },
  },
];

const CustomerStories: React.FC = () => {
  const [stories, setStories] = useState<StorefrontStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);

  // Active video modal state (single video instance on demand)
  const [activeVideo, setActiveVideo] = useState<StorefrontStory | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [videoLoading, setVideoLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const interactionTimeoutRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let mounted = true;
    const fetchStories = async () => {
      try {
        setLoading(true);
        const { data } = await API.get('/customer-stories', {
          params: { page: 1, limit: 20 },
        });
        if (mounted && data.success) {
          setStories(data.stories || []);
        }
      } catch (err) {
        console.error('Failed to load customer stories:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchStories();
    return () => {
      mounted = false;
    };
  }, []);

  const isDevPreview = import.meta.env.DEV && !loading && stories.length === 0;
  const displayStories = isDevPreview ? DEV_PREVIEW_STORIES : stories;

  const shouldLoop = displayStories.length >= 3;
  const renderedStories = shouldLoop ? [...displayStories, ...displayStories] : displayStories;

  // Continuous gentle horizontal scroll using requestAnimationFrame
  useEffect(() => {
    if (
      loading ||
      displayStories.length < 2 ||
      isUserPaused ||
      isHovering ||
      isFocused ||
      isInteracting ||
      activeVideo ||
      shouldReduceMotion
    ) {
      return;
    }

    let animationFrameId: number;
    let lastTime = performance.now();
    const speedPxPerMs = 0.04; // Subtle, unhurried editorial drift

    const tick = (now: number) => {
      const container = scrollContainerRef.current;
      if (container) {
        const delta = now - lastTime;
        lastTime = now;
        container.scrollLeft += delta * speedPxPerMs;

        if (shouldLoop) {
          const halfScroll = container.scrollWidth / 2;
          if (container.scrollLeft >= halfScroll) {
            container.scrollLeft -= halfScroll;
          }
        } else {
          const maxScroll = container.scrollWidth - container.clientWidth;
          if (maxScroll > 0 && container.scrollLeft >= maxScroll - 1) {
            container.scrollLeft = 0;
          }
        }
      }
      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameId);
  }, [
    loading,
    displayStories.length,
    shouldLoop,
    isUserPaused,
    isHovering,
    isFocused,
    isInteracting,
    activeVideo,
    shouldReduceMotion,
  ]);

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
    }, 2500);
  };

  const scrollByCard = useCallback(
    (direction: 'prev' | 'next') => {
      const container = scrollContainerRef.current;
      if (!container) return;
      const step = Math.min(320, container.clientWidth * 0.8);
      container.scrollBy({
        left: direction === 'next' ? step : -step,
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
    },
    [shouldReduceMotion]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollByCard('next');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollByCard('prev');
    }
  };

  const openVideoModal = (story: StorefrontStory) => {
    setVideoLoading(true);
    setVideoError(false);
    setIsMuted(true); // Never autoplay audio
    setActiveVideo(story);
  };

  const closeVideoModal = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setActiveVideo(null);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  if (!loading && displayStories.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="customer-stories-heading"
      className="w-full bg-[#F9F5EE] py-16 sm:py-20 lg:py-24 overflow-x-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-xl">
            <span className="block font-sans text-[10px] sm:text-[11px] tracking-[0.35em] uppercase text-[#780000] font-medium mb-2">
              COMMUNITY &amp; PATRONS
            </span>
            <h2
              id="customer-stories-heading"
              className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#0D0B0A] font-normal tracking-tight leading-tight"
            >
              Worn, Loved &amp; Shared
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#595550] italic mt-2.5 leading-relaxed">
              Real stories, beautiful moments, and the people who make TANVO special.
            </p>
            {isDevPreview && (
              <p className="font-sans text-[11px] text-[#780000] mt-2">
                Preview Mode (local dev only) — Upload stories in Admin Dashboard &rarr; Customer Stories to replace these previews.
              </p>
            )}
          </div>

          {/* Accessible Controls: Pause/Play & Prev/Next */}
          {displayStories.length > 1 && (
            <div className="flex items-center gap-2.5 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setIsUserPaused((prev) => !prev)}
                aria-pressed={isUserPaused}
                aria-label={isUserPaused ? 'Resume story gallery' : 'Pause story gallery'}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#0D0B0A]/20 text-[#0D0B0A] font-sans text-[10px] tracking-[0.2em] uppercase transition-colors hover:border-[#C9A84C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
              >
                {isUserPaused ? <Play size={12} /> : <Pause size={12} />}
                <span>{isUserPaused ? 'Play' : 'Pause'}</span>
              </button>

              <button
                type="button"
                onClick={() => scrollByCard('prev')}
                aria-label="Previous customer story"
                className="w-9 h-9 flex items-center justify-center border border-[#0D0B0A]/20 text-[#0D0B0A] transition-colors hover:border-[#C9A84C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                onClick={() => scrollByCard('next')}
                aria-label="Next customer story"
                className="w-9 h-9 flex items-center justify-center border border-[#0D0B0A]/20 text-[#0D0B0A] transition-colors hover:border-[#C9A84C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Horizontal Story Track */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        {loading ? (
          <div className="flex gap-4 sm:gap-6 overflow-hidden">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="flex-shrink-0 w-[72vw] sm:w-[44vw] md:w-[270px] lg:w-[290px] aspect-[9/16] rounded-xl bg-[#F4EDE0] animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div
            ref={scrollContainerRef}
            role="region"
            aria-roledescription="carousel"
            aria-label="Customer stories and reviews"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onTouchStart={handleInteractionStart}
            onTouchEnd={handleInteractionEnd}
            onPointerDown={handleInteractionStart}
            onPointerUp={handleInteractionEnd}
            className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory md:snap-none pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {renderedStories.map((story, idx) => {
              const cardKey = `${story._id}-${idx}`;
              const productLink = story.product
                ? story.product._id === 'preview'
                  ? '/shop'
                  : `/product/${story.product._id}`
                : null;

              if (story.contentType === 'review') {
                return (
                  <article
                    key={cardKey}
                    className="flex-shrink-0 w-[72vw] sm:w-[44vw] md:w-[270px] lg:w-[290px] aspect-[9/16] snap-start rounded-xl bg-[#F4EDE0] border border-[#C9A84C]/25 p-5 sm:p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-0.5 text-[#C9A84C]" aria-label={`${story.rating || 5} out of 5 stars`}>
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              size={13}
                              fill={starIdx < (story.rating || 5) ? 'currentColor' : 'none'}
                            />
                          ))}
                        </div>
                        {story.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase text-[#0D0B0A]/70 font-medium">
                            <CheckCircle2 size={11} className="text-[#780000]" />
                            Verified
                          </span>
                        )}
                      </div>

                      {story.thumbnailUrl && (
                        <div className="w-full h-36 rounded-lg overflow-hidden mb-4 bg-[#E9DFCE]">
                          <img
                            src={story.thumbnailUrl}
                            alt={story.product?.name || 'Customer review photo'}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      <p className="font-serif text-base sm:text-lg text-[#0D0B0A] leading-relaxed line-clamp-6">
                        &ldquo;{story.caption}&rdquo;
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#C9A84C]/20 space-y-2">
                      <p className="font-sans text-xs font-semibold text-[#0D0B0A] tracking-wide">
                        {story.customerName}
                      </p>

                      {story.product && productLink && (
                        <Link
                          to={productLink}
                          className="flex items-center gap-2.5 group"
                        >
                          {story.product.images?.[0]?.url && (
                            <img
                              src={story.product.images[0].url}
                              alt={story.product.name}
                              loading="lazy"
                              className="w-8 h-8 rounded object-cover border border-[#C9A84C]/30"
                            />
                          )}
                          <span className="font-sans text-[11px] text-[#595550] group-hover:text-[#780000] transition-colors line-clamp-1">
                            {story.product.name} &rarr;
                          </span>
                        </Link>
                      )}
                    </div>
                  </article>
                );
              }

              // Video or Photograph Card (9:16 editorial portrait)
              const isVideo = story.contentType === 'video';
              const posterSrc = story.thumbnailUrl || story.mediaUrl;

              return (
                <article
                  key={cardKey}
                  className="group relative flex-shrink-0 w-[72vw] sm:w-[44vw] md:w-[270px] lg:w-[290px] aspect-[9/16] snap-start rounded-xl overflow-hidden bg-[#0D0B0A]"
                >
                  {posterSrc ? (
                    <img
                      src={posterSrc}
                      alt={
                        story.customerName
                          ? `${story.customerName} wearing TANVO`
                          : 'TANVO customer story'
                      }
                      loading="lazy"
                      className={`w-full h-full object-cover ${
                        shouldReduceMotion
                          ? ''
                          : 'transition-transform duration-700 ease-out group-hover:scale-[1.03]'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full bg-[#1C1815]" />
                  )}

                  {/* Subtle bottom gradient for text legibility */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#0D0B0A]/90 via-[#0D0B0A]/35 to-transparent"
                  />

                  {/* Video Play Trigger */}
                  {isVideo && (
                    <button
                      type="button"
                      onClick={() => openVideoModal(story)}
                      aria-label={`Play customer video${story.customerName ? ` by ${story.customerName}` : ''}`}
                      className="absolute inset-0 z-10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
                    >
                      <span className="w-12 h-12 rounded-full bg-[#F9F5EE]/90 text-[#0D0B0A] flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-105">
                        <Play size={18} className="ml-0.5" fill="currentColor" />
                      </span>
                    </button>
                  )}

                  {/* Card Footer Overlay */}
                  <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5 text-left pointer-events-none">
                    {(story.customerName || story.instagramHandle) && (
                      <div className="flex items-center gap-2 mb-1">
                        {story.customerName && (
                          <span className="font-sans text-xs font-medium text-[#F9F5EE]">
                            {story.customerName}
                          </span>
                        )}
                        {story.instagramHandle && (
                          <span className="font-sans text-[11px] text-[#C9A84C]">
                            @{story.instagramHandle}
                          </span>
                        )}
                      </div>
                    )}

                    {story.caption && (
                      <p className="font-sans text-[11px] text-[#F9F5EE]/85 leading-relaxed line-clamp-2 mb-2.5">
                        {story.caption}
                      </p>
                    )}

                    {story.product && productLink && (
                      <Link
                        to={productLink}
                        className="pointer-events-auto inline-flex items-center gap-1.5 font-sans text-[10px] tracking-[0.18em] uppercase text-[#C9A84C] hover:text-[#F9F5EE] border-b border-[#C9A84C]/50 pb-0.5 transition-colors"
                      >
                        <span className="truncate max-w-[190px]">{story.product.name}</span>
                        <span aria-hidden="true">&rarr;</span>
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Single On-Demand 9:16 Video Playback Modal */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.customerName ? `Video by ${activeVideo.customerName}` : 'Customer story video'}
          className="fixed inset-0 z-50 bg-[#0D0B0A]/85 flex items-center justify-center p-4"
          onClick={closeVideoModal}
        >
          <div
            className="relative w-full max-w-[360px] aspect-[9/16] rounded-xl overflow-hidden bg-[#0D0B0A] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Controls */}
            <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                className="w-9 h-9 rounded-full bg-[#0D0B0A]/65 text-[#F9F5EE] flex items-center justify-center hover:bg-[#0D0B0A] transition-colors"
              >
                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <button
                type="button"
                onClick={closeVideoModal}
                aria-label="Close video"
                className="w-9 h-9 rounded-full bg-[#0D0B0A]/65 text-[#F9F5EE] flex items-center justify-center hover:bg-[#0D0B0A] transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {videoLoading && !videoError && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0D0B0A]/40 z-10 pointer-events-none">
                <Loader2 className="animate-spin text-[#C9A84C]" size={28} />
              </div>
            )}

            {activeVideo._id.startsWith('preview-') ? (
              <img
                src={activeVideo.thumbnailUrl}
                alt={activeVideo.customerName || 'Video story preview'}
                className="w-full h-full object-cover"
              />
            ) : videoError ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 text-[#F9F5EE]">
                <p className="font-serif text-lg mb-2">Unable to play video</p>
                <p className="font-sans text-xs text-[#F9F5EE]/70">
                  Please check your connection and try again.
                </p>
              </div>
            ) : (
              <video
                ref={videoRef}
                src={activeVideo.mediaUrl}
                poster={activeVideo.thumbnailUrl}
                muted={isMuted}
                controls
                autoPlay
                playsInline
                onLoadedData={() => setVideoLoading(false)}
                onError={() => {
                  setVideoLoading(false);
                  setVideoError(true);
                }}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default CustomerStories;
