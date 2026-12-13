import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, CheckCircle2, Upload, X, Loader2 } from 'lucide-react';
import API from '../services/api';

interface LinkedProduct {
  _id: string;
  name: string;
  images?: Array<{ url: string }>;
}

interface FamilyStory {
  _id: string;
  contentType: 'video' | 'image' | 'review';
  source: string;
  customerName: string;
  instagramHandle?: string;
  caption: string;
  mediaUrl: string;
  thumbnailUrl: string;
  product?: LinkedProduct | null;
  rating?: number | null;
  isVerifiedPurchase?: boolean;
}

const TheTanvoFamily: React.FC = () => {
  const [stories, setStories] = useState<FamilyStory[]>([]);
  const [products, setProducts] = useState<LinkedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  // Submission modal state
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    contentType: 'image' as 'video' | 'image' | 'review',
    customerName: '',
    instagramHandle: '',
    caption: '',
    product: '',
    consentGranted: false,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [storiesRes, productsRes] = await Promise.all([
          API.get('/customer-stories', { params: { page: 1, limit: 40 } }),
          API.get('/products', { params: { limit: 60 } }).catch(() => ({ data: { products: [] } })),
        ]);
        if (storiesRes.data?.success) {
          setStories(storiesRes.data.stories || []);
        }
        setProducts(productsRes.data?.products || []);
      } catch (err) {
        console.error('Error loading The TANVO Family:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Visual stories (approved photos & direct videos)
  const visualStories = stories.filter(
    (s) =>
      (s.contentType === 'image' || s.contentType === 'video') &&
      Boolean(s.mediaUrl) &&
      !s.mediaUrl.includes('instagram.com/')
  );

  // Genuine reviews & written stories
  const reviewStories = stories.filter(
    (s) => s.contentType === 'review' && Boolean(s.caption)
  );

  // Hero visual composition uses up to 3 real approved visual stories
  const heroPrimary = visualStories[0] || null;
  const heroSecondary = visualStories[1] || null;
  const heroTertiary = visualStories[2] || null;

  // Moments with TANVO gallery shows remaining visual stories (or all if <= 3 so gallery isn't empty)
  const galleryStories =
    visualStories.length > 3 ? visualStories.slice(3) : visualStories;
  const featuredMoment = galleryStories[0] || null;
  const supportingMoments = galleryStories.slice(1);

  // Words from Our Family: 1 prominent featured testimonial + supporting reflections
  const featuredReview = reviewStories[0] || null;
  const supportingReviews = reviewStories.slice(1);

  const handleSubmitStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    if (!form.customerName.trim()) {
      setSubmitError('Please enter your name.');
      return;
    }

    if ((form.contentType === 'video' || form.contentType === 'image') && !mediaFile) {
      setSubmitError(`Please select a ${form.contentType} file to upload.`);
      return;
    }

    if (form.contentType === 'review' && !form.caption.trim()) {
      setSubmitError('Please write a short reflection to share.');
      return;
    }

    try {
      setSubmitting(true);
      const fd = new FormData();
      fd.append('contentType', form.contentType);
      fd.append('customerName', form.customerName);
      fd.append('instagramHandle', form.instagramHandle);
      fd.append('caption', form.caption);
      if (form.product) fd.append('product', form.product);
      fd.append('consentGranted', String(form.consentGranted));
      if (mediaFile) fd.append('media', mediaFile);

      const { data } = await API.post('/customer-stories/submit', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
      });

      setSubmitSuccess(
        data.message || 'Thank you! Your story has been received by Team TANVO for review.'
      );
      setForm({
        contentType: 'image',
        customerName: '',
        instagramHandle: '',
        caption: '',
        product: '',
        consentGranted: false,
      });
      setMediaFile(null);
    } catch (err: any) {
      setSubmitError(err.response?.data?.message || 'Unable to submit your story right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderVisualMedia = (story: FamilyStory, className = '') => {
    if (story.contentType === 'video') {
      return (
        <video
          src={story.mediaUrl}
          poster={story.thumbnailUrl || undefined}
          muted
          controls
          playsInline
          preload="metadata"
          className={`w-full h-full object-cover ${className}`}
        />
      );
    }
    return (
      <img
        src={story.mediaUrl}
        alt={story.customerName ? `${story.customerName} in TANVO` : 'TANVO Patron'}
        loading="lazy"
        className={`w-full h-full object-cover object-top ${className}`}
      />
    );
  };

  return (
    <div className="bg-[#F9F5EE] min-h-screen text-[#0D0B0A] overflow-x-hidden">
      {/* ─── ASYMMETRIC EDITORIAL HERO ─────────────────────────────────────── */}
      <header className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-16 sm:pt-24 lg:pt-28 pb-16 sm:pb-24 border-b border-[#C9A84C]/25">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-5 space-y-6">
            <span className="block font-sans text-[10px] sm:text-[11px] tracking-[0.38em] uppercase text-[#780000] font-medium">
              OUR COMMUNITY
            </span>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[62px] text-[#0D0B0A] font-normal tracking-tight leading-[1.05]">
              The TANVO Family
            </h1>

            <p className="font-serif text-lg sm:text-xl text-[#7A6A58] italic leading-relaxed">
              More than a purchase. A connection woven together.
            </p>

            <div className="w-12 h-[1px] bg-[#C9A84C]/70" />

            <p className="font-sans text-xs sm:text-sm text-[#595550] leading-[1.85] max-w-md">
              &ldquo;Every saree has a story. Every person who wears it becomes a part of ours. Meet the people who make TANVO what it is.&rdquo;
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setSubmitSuccess(null);
                  setSubmitError(null);
                  setIsSubmitOpen(true);
                }}
                className="inline-flex items-center gap-2 font-sans text-[11px] tracking-[0.22em] uppercase text-[#0D0B0A] border-b border-[#780000] pb-1 transition-colors hover:text-[#780000]"
              >
                <span>Share Your TANVO Story</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
            </div>
          </div>

          {/* Asymmetric Customer Portrait Composition */}
          <div className="lg:col-span-7">
            {loading ? (
              <div className="aspect-[4/5] sm:aspect-[16/11] bg-[#F4EDE0] animate-pulse" />
            ) : heroPrimary ? (
              <div className="relative grid grid-cols-12 gap-4 items-end">
                {/* Dominant Customer Portrait */}
                <div
                  className={`${
                    heroSecondary ? 'col-span-12 sm:col-span-8' : 'col-span-12'
                  } relative`}
                >
                  <div className="aspect-[4/5] overflow-hidden bg-[#F4EDE0]">
                    {renderVisualMedia(heroPrimary)}
                  </div>
                  {(heroPrimary.customerName || heroPrimary.product) && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-sans text-[11px] tracking-[0.18em] uppercase text-[#7A6A58]">
                        {heroPrimary.customerName}
                        {heroPrimary.instagramHandle ? ` · @${heroPrimary.instagramHandle}` : ''}
                      </span>
                      {heroPrimary.product && (
                        <Link
                          to={`/product/${heroPrimary.product._id}`}
                          className="font-sans text-[10px] tracking-[0.18em] uppercase text-[#780000] hover:underline"
                        >
                          {heroPrimary.product.name}
                        </Link>
                      )}
                    </div>
                  )}
                </div>

                {/* Supporting Overlapping Portraits (Desktop & Tablet) */}
                {heroSecondary && (
                  <div className="col-span-12 sm:col-span-4 space-y-4 sm:pb-8">
                    <div className="aspect-[3/4] overflow-hidden bg-[#F4EDE0] sm:-ml-10 sm:border-4 sm:border-[#F9F5EE] shadow-[0_18px_40px_rgba(13,11,10,0.08)]">
                      {renderVisualMedia(heroSecondary)}
                    </div>
                    {heroTertiary && (
                      <div className="hidden sm:block aspect-square overflow-hidden bg-[#F4EDE0]">
                        {renderVisualMedia(heroTertiary)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* Tasteful editorial empty frame when no visual stories exist yet */
              <div className="aspect-[4/3] bg-[#F4EDE0] border border-[#C9A84C]/25 flex flex-col items-center justify-center p-8 text-center">
                <span className="font-sans text-[10px] tracking-[0.35em] uppercase text-[#7A6A58] mb-3">
                  PATRON ARCHIVE
                </span>
                <p className="font-serif text-2xl text-[#0D0B0A] mb-2">
                  Stories in the Making
                </p>
                <p className="font-sans text-xs text-[#595550] max-w-sm leading-relaxed">
                  Approved customer portraits and moments will appear here as our community shares their TANVO heirlooms.
                </p>
              </div>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* ─── MOMENTS WITH TANVO (UNIFIED EDITORIAL GALLERY) ──────────────── */}
        {!loading && galleryStories.length > 0 && (
          <section
            aria-labelledby="moments-heading"
            className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 border-b border-[#C9A84C]/20"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 sm:mb-16">
              <div>
                <span className="block font-sans text-[10px] tracking-[0.35em] uppercase text-[#780000] font-medium mb-2">
                  EDITORIAL GALLERY
                </span>
                <h2
                  id="moments-heading"
                  className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#0D0B0A] font-normal tracking-tight"
                >
                  Moments with TANVO
                </h2>
              </div>
              <p className="font-sans text-xs sm:text-sm text-[#7A6A58] max-w-xs leading-relaxed">
                Real patrons wearing handwoven Odisha silk across celebrations, family gatherings, and quiet everyday grace.
              </p>
            </div>

            {/* Featured Customer Story Spread */}
            {featuredMoment && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center mb-16 sm:mb-24">
                <div className="lg:col-span-7">
                  <div
                    className={`overflow-hidden bg-[#F4EDE0] ${
                      featuredMoment.contentType === 'video'
                        ? 'aspect-[9/16] max-h-[580px] mx-auto lg:mx-0'
                        : 'aspect-[4/5] sm:aspect-[5/4]'
                    }`}
                  >
                    {renderVisualMedia(featuredMoment)}
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-5">
                  <span className="block font-sans text-[10px] tracking-[0.32em] uppercase text-[#7A6A58]">
                    {featuredMoment.contentType === 'video' ? 'IN MOTION · FEATURED' : 'FEATURED MOMENT'}
                  </span>

                  {featuredMoment.caption && (
                    <blockquote className="font-serif text-2xl sm:text-3xl text-[#0D0B0A] leading-[1.35] font-normal">
                      &ldquo;{featuredMoment.caption}&rdquo;
                    </blockquote>
                  )}

                  <div className="pt-2 space-y-1">
                    {featuredMoment.customerName && (
                      <p className="font-sans text-xs sm:text-sm font-medium text-[#0D0B0A]">
                        {featuredMoment.customerName}
                        {featuredMoment.instagramHandle && (
                          <span className="text-[#7A6A58] font-normal ml-2">
                            @{featuredMoment.instagramHandle}
                          </span>
                        )}
                      </p>
                    )}
                    {featuredMoment.product && (
                      <Link
                        to={`/product/${featuredMoment.product._id}`}
                        className="inline-block pt-2 font-sans text-[11px] tracking-[0.2em] uppercase text-[#780000] border-b border-[#C9A84C] pb-0.5 hover:text-[#0D0B0A] transition-colors"
                      >
                        {featuredMoment.product.name} &rarr;
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Asymmetric Magazine Layout for Supporting Photos & Videos */}
            {supportingMoments.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-y-14 md:gap-x-10 lg:gap-x-14 items-start">
                {supportingMoments.map((item, idx) => {
                  // Alternate column spans and vertical offsets for an editorial magazine cadence
                  const isWide = idx % 3 === 0;
                  const colSpanClass = isWide ? 'md:col-span-7' : 'md:col-span-5';
                  const offsetClass = idx % 2 === 1 ? 'md:mt-16' : '';
                  const aspectClass =
                    item.contentType === 'video'
                      ? 'aspect-[9/16] max-h-[540px]'
                      : isWide
                      ? 'aspect-[4/3]'
                      : 'aspect-[3/4]';

                  return (
                    <article
                      key={item._id}
                      className={`${colSpanClass} ${offsetClass} space-y-3.5`}
                    >
                      <div className={`overflow-hidden bg-[#F4EDE0] ${aspectClass}`}>
                        {renderVisualMedia(
                          item,
                          item.contentType === 'image'
                            ? 'transition-transform duration-700 hover:scale-[1.02]'
                            : ''
                        )}
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-[#7A6A58]">
                            {item.contentType === 'video' ? 'IN MOTION' : 'PATRON PORTRAIT'}
                          </span>
                          {item.product && (
                            <Link
                              to={`/product/${item.product._id}`}
                              className="font-sans text-[10px] tracking-[0.16em] uppercase text-[#780000] hover:underline truncate max-w-[200px]"
                            >
                              {item.product.name} &rarr;
                            </Link>
                          )}
                        </div>

                        {item.caption && (
                          <p className="font-serif text-lg text-[#0D0B0A] leading-relaxed">
                            &ldquo;{item.caption}&rdquo;
                          </p>
                        )}

                        {(item.customerName || item.instagramHandle) && (
                          <p className="font-sans text-xs text-[#595550]">
                            <span className="font-medium text-[#0D0B0A]">
                              {item.customerName}
                            </span>
                            {item.instagramHandle && (
                              <span className="text-[#7A6A58] ml-1.5">
                                @{item.instagramHandle}
                              </span>
                            )}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ─── WORDS FROM OUR FAMILY (EDITORIAL TESTIMONIALS) ──────────────── */}
        <section
          aria-labelledby="words-heading"
          className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24"
        >
          <div className="mb-12 sm:mb-16">
            <span className="block font-sans text-[10px] tracking-[0.35em] uppercase text-[#780000] font-medium mb-2">
              VERIFIED REFLECTIONS
            </span>
            <h2
              id="words-heading"
              className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#0D0B0A] font-normal tracking-tight"
            >
              Words from Our Family
            </h2>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-[#C9A84C]" size={26} />
            </div>
          ) : !featuredReview ? (
            <div className="py-12 border-t border-b border-[#C9A84C]/25 text-center max-w-xl mx-auto">
              <p className="font-serif text-xl text-[#0D0B0A] mb-2">
                No published reflections yet.
              </p>
              <p className="font-sans text-xs text-[#595550]">
                Genuine customer reviews and verified reflections will appear here once approved.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              {/* Prominent Featured Testimonial */}
              <article className="lg:col-span-7 bg-[#F4EDE0]/70 border-l-2 border-[#C9A84C] p-7 sm:p-10 lg:p-12 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    className="flex items-center gap-1 text-[#C9A84C]"
                    aria-label={`${featuredReview.rating || 5} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i < (featuredReview.rating || 5) ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                  {featuredReview.isVerifiedPurchase && (
                    <span className="inline-flex items-center gap-1.5 font-sans text-[10px] tracking-[0.16em] uppercase text-[#780000] font-medium">
                      <CheckCircle2 size={12} />
                      Verified Purchase
                    </span>
                  )}
                </div>

                <blockquote className="font-serif text-2xl sm:text-3xl lg:text-[32px] text-[#0D0B0A] leading-[1.38] font-normal">
                  &ldquo;{featuredReview.caption}&rdquo;
                </blockquote>

                <div className="pt-4 border-t border-[#C9A84C]/25 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {featuredReview.thumbnailUrl && (
                      <img
                        src={featuredReview.thumbnailUrl}
                        alt={featuredReview.customerName}
                        loading="lazy"
                        className="w-11 h-11 object-cover rounded-full border border-[#C9A84C]/40"
                      />
                    )}
                    <div>
                      <p className="font-sans text-sm font-medium text-[#0D0B0A]">
                        {featuredReview.customerName}
                      </p>
                      {featuredReview.product && (
                        <Link
                          to={`/product/${featuredReview.product._id}`}
                          className="font-sans text-[11px] tracking-[0.14em] uppercase text-[#7A6A58] hover:text-[#780000] transition-colors"
                        >
                          {featuredReview.product.name} &rarr;
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </article>

              {/* Supporting Testimonials Arranged Beside the Featured Story */}
              {supportingReviews.length > 0 && (
                <div className="lg:col-span-5 divide-y divide-[#C9A84C]/25">
                  {supportingReviews.map((rev) => (
                    <article key={rev._id} className="py-6 first:pt-0 last:pb-0 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5 text-[#C9A84C]">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={11}
                              fill={i < (rev.rating || 5) ? 'currentColor' : 'none'}
                            />
                          ))}
                        </div>
                        {rev.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 font-sans text-[9px] tracking-[0.14em] uppercase text-[#780000]">
                            <CheckCircle2 size={10} />
                            Verified
                          </span>
                        )}
                      </div>

                      <p className="font-serif text-base sm:text-lg text-[#0D0B0A] leading-relaxed">
                        &ldquo;{rev.caption}&rdquo;
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-sans font-medium text-[#0D0B0A]">
                          — {rev.customerName}
                        </span>
                        {rev.product && (
                          <Link
                            to={`/product/${rev.product._id}`}
                            className="font-sans text-[10px] tracking-[0.14em] uppercase text-[#7A6A58] hover:text-[#780000]"
                          >
                            {rev.product.name}
                          </Link>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* ─── WARM EDITORIAL CLOSING CTA ────────────────────────────────────── */}
      <section className="bg-[#F4EDE0] border-t border-[#C9A84C]/25 py-20 sm:py-28 px-6 text-center">
        <div className="max-w-xl mx-auto space-y-5">
          <span className="block font-sans text-[10px] tracking-[0.38em] uppercase text-[#7A6A58]">
            JOIN THE JOURNAL
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#0D0B0A] font-normal">
            Your Story Belongs Here.
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#595550] leading-relaxed">
            Every customer becomes a part of our story. Share yours with TANVO.
          </p>
          <div className="pt-3">
            <button
              type="button"
              onClick={() => {
                setSubmitSuccess(null);
                setSubmitError(null);
                setIsSubmitOpen(true);
              }}
              className="inline-flex items-center gap-2.5 bg-[#780000] text-[#F9F5EE] px-8 py-3.5 font-sans text-[11px] tracking-[0.22em] uppercase font-medium transition-colors duration-300 hover:bg-[#0D0B0A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
            >
              Share Your TANVO Story
            </button>
          </div>
        </div>
      </section>

      {/* ─── REDESIGNED MINIMAL SUBMISSION MODAL ───────────────────────────── */}
      {isSubmitOpen && (
        <div className="fixed inset-0 z-[100] bg-[#0D0B0A]/60 flex items-center justify-center p-3 sm:p-5">
          <div className="bg-[#F9F5EE] border border-[#C9A84C]/30 max-w-md w-full max-h-[88dvh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-start justify-between px-6 py-5 border-b border-[#C9A84C]/20 flex-shrink-0">
              <div>
                <span className="block font-sans text-[9px] tracking-[0.3em] uppercase text-[#780000] mb-1">
                  THE TANVO FAMILY
                </span>
                <h3 className="font-serif text-2xl text-[#0D0B0A]">
                  Share Your Story
                </h3>
                <p className="font-sans text-xs text-[#7A6A58] mt-1">
                  We&apos;d love to hear how TANVO became part of your moment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSubmitOpen(false)}
                aria-label="Close"
                className="p-1 text-[#595550] hover:text-[#0D0B0A]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-5 space-y-4 flex-1">
              {submitSuccess ? (
                <div className="py-6 text-center space-y-4">
                  <p className="font-serif text-2xl text-[#0D0B0A]">Thank You</p>
                  <p className="font-sans text-xs text-[#595550] leading-relaxed">
                    {submitSuccess}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSubmitOpen(false)}
                    className="px-6 py-2.5 bg-[#0D0B0A] text-[#F9F5EE] font-sans text-[11px] uppercase tracking-[0.2em]"
                  >
                    Return to Journal
                  </button>
                </div>
              ) : (
                <form id="family-story-submit-form" onSubmit={handleSubmitStory} className="space-y-4">
                  {submitError && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs">
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-sans text-[11px] uppercase tracking-wider text-[#595550] mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.customerName}
                        onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                        placeholder="e.g., Ananya Mishra"
                        className="w-full px-3 py-2 border border-[#C9A84C]/35 text-sm bg-white focus:outline-none focus:border-[#780000]"
                      />
                    </div>
                    <div>
                      <label className="block font-sans text-[11px] uppercase tracking-wider text-[#595550] mb-1">
                        Instagram (optional)
                      </label>
                      <input
                        type="text"
                        value={form.instagramHandle}
                        onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })}
                        placeholder="without @"
                        className="w-full px-3 py-2 border border-[#C9A84C]/35 text-sm bg-white focus:outline-none focus:border-[#780000]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-sans text-[11px] uppercase tracking-wider text-[#595550] mb-1">
                        Format
                      </label>
                      <select
                        value={form.contentType}
                        onChange={(e) => setForm({ ...form, contentType: e.target.value as any })}
                        className="w-full px-3 py-2 border border-[#C9A84C]/35 text-sm bg-white focus:outline-none focus:border-[#780000]"
                      >
                        <option value="image">Photograph</option>
                        <option value="video">Short Video</option>
                        <option value="review">Written Reflection</option>
                      </select>
                    </div>

                    {products.length > 0 && (
                      <div>
                        <label className="block font-sans text-[11px] uppercase tracking-wider text-[#595550] mb-1">
                          Piece Worn
                        </label>
                        <select
                          value={form.product}
                          onChange={(e) => setForm({ ...form, product: e.target.value })}
                          className="w-full px-3 py-2 border border-[#C9A84C]/35 text-sm bg-white focus:outline-none focus:border-[#780000]"
                        >
                          <option value="">— Optional —</option>
                          {products.map((p) => (
                            <option key={p._id} value={p._id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {(form.contentType === 'image' || form.contentType === 'video') && (
                    <label className="flex items-center justify-center gap-2 px-4 py-3.5 border border-dashed border-[#C9A84C]/60 cursor-pointer bg-white text-xs text-[#595550] hover:border-[#780000] transition-colors">
                      <Upload size={15} />
                      <span>
                        {mediaFile
                          ? mediaFile.name
                          : `Upload ${form.contentType === 'video' ? 'video (MP4/MOV)' : 'photograph (JPG/PNG)'}`}
                      </span>
                      <input
                        type="file"
                        accept={
                          form.contentType === 'video'
                            ? 'video/mp4,video/quicktime,video/webm'
                            : 'image/jpeg,image/png,image/webp'
                        }
                        onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                    </label>
                  )}

                  <div>
                    <label className="block font-sans text-[11px] uppercase tracking-wider text-[#595550] mb-1">
                      Your Story / Testimonial
                    </label>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={form.caption}
                      onChange={(e) => setForm({ ...form, caption: e.target.value })}
                      placeholder="Share a few words about your experience..."
                      className="w-full px-3 py-2 border border-[#C9A84C]/35 text-sm bg-white focus:outline-none focus:border-[#780000]"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 p-3 bg-[#F4EDE0]/70 border border-[#C9A84C]/30 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.consentGranted}
                      onChange={(e) => setForm({ ...form, consentGranted: e.target.checked })}
                      className="mt-0.5"
                    />
                    <span className="font-sans text-[11px] text-[#595550] leading-relaxed">
                      Optional: I grant TANVO permission to feature my submitted story, photograph, or video on TANVO&apos;s website and official channels.
                    </span>
                  </label>
                </form>
              )}
            </div>

            {!submitSuccess && (
              <div className="flex items-center justify-end gap-4 px-6 py-4 border-t border-[#C9A84C]/20 bg-[#F9F5EE] flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsSubmitOpen(false)}
                  className="font-sans text-xs text-[#595550] hover:text-[#0D0B0A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="family-story-submit-form"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#780000] text-[#F9F5EE] font-sans text-[11px] uppercase tracking-[0.2em] font-medium hover:bg-[#0D0B0A] disabled:opacity-60 transition-colors"
                >
                  {submitting && <Loader2 size={14} className="animate-spin" />}
                  {submitting ? 'Sending...' : 'Submit Story'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TheTanvoFamily;
