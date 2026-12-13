import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Upload,
  X,
  Loader2,
} from 'lucide-react';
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
  const [isPaused, setIsPaused] = useState(false);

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

  const videoTrackRef = useRef<HTMLDivElement>(null);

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

  const videos = stories.filter(
    (s) =>
      s.contentType === 'video' &&
      Boolean(s.mediaUrl) &&
      !s.mediaUrl.includes('instagram.com/')
  );
  const photos = stories.filter(
    (s) =>
      s.contentType === 'image' &&
      Boolean(s.mediaUrl) &&
      !s.mediaUrl.includes('instagram.com/')
  );
  const reviews = stories.filter((s) => s.contentType === 'review' && Boolean(s.caption));

  const scrollVideos = (dir: 'prev' | 'next') => {
    const el = videoTrackRef.current;
    if (!el) return;
    const step = Math.min(340, el.clientWidth * 0.8);
    el.scrollBy({ left: dir === 'next' ? step : -step, behavior: 'smooth' });
  };

  const handleSubmitStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    if (!form.customerName.trim()) {
      setSubmitError('Please enter your name.');
      return;
    }

    if ((form.contentType === 'video' || form.contentType === 'image') && !mediaFile) {
      setSubmitError(`Please upload a ${form.contentType} file.`);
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
        data.message || 'Thank you! Your story has been submitted for review by Team TANVO.'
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
      setSubmitError(err.response?.data?.message || 'Failed to submit your story.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F9F5EE] min-h-screen text-[#0D0B0A]">
      {/* Opening / Hero Section */}
      <header className="py-20 sm:py-28 px-6 text-center bg-[#F9F5EE] border-b border-[#C9A84C]/25">
        <div className="max-w-3xl mx-auto">
          <span className="block font-sans text-[11px] tracking-[0.4em] uppercase text-[#780000] font-medium mb-4">
            OUR COMMUNITY
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#0D0B0A] font-normal tracking-tight leading-tight mb-4">
            The TANVO Family
          </h1>
          <p className="font-serif text-lg sm:text-xl text-[#7A6A58] italic mb-6">
            More than a purchase. A connection woven together.
          </p>
          <p className="font-sans text-sm sm:text-base text-[#595550] leading-relaxed max-w-2xl mx-auto">
            &ldquo;Every saree has a story. Every person who wears it becomes a part of ours. Meet the people who make TANVO what it is.&rdquo;
          </p>
        </div>
      </header>

      <main>
        {/* Section 1: Customer Video Gallery */}
        {videos.length > 0 && (
          <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-10 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="block font-sans text-[10px] tracking-[0.35em] uppercase text-[#780000] font-medium mb-1.5">
                  IN MOTION
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#0D0B0A]">
                  Customer Video Gallery
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-pressed={isPaused}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#0D0B0A]/20 text-[10px] tracking-[0.2em] uppercase hover:border-[#C9A84C]"
                >
                  {isPaused ? <Play size={12} /> : <Pause size={12} />}
                  <span>{isPaused ? 'Play' : 'Pause'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollVideos('prev')}
                  aria-label="Previous video"
                  className="w-9 h-9 flex items-center justify-center border border-[#0D0B0A]/20 hover:border-[#C9A84C]"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollVideos('next')}
                  aria-label="Next video"
                  className="w-9 h-9 flex items-center justify-center border border-[#0D0B0A]/20 hover:border-[#C9A84C]"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div
              ref={videoTrackRef}
              className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {videos.map((v) => (
                <article
                  key={v._id}
                  className="relative flex-shrink-0 w-[72vw] sm:w-[44vw] md:w-[270px] aspect-[9/16] snap-start rounded-xl overflow-hidden bg-[#0D0B0A]"
                >
                  <video
                    src={v.mediaUrl}
                    poster={v.thumbnailUrl || undefined}
                    muted
                    autoPlay={!isPaused}
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0D0B0A]/90 via-[#0D0B0A]/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-[#F9F5EE]">
                    {v.customerName && (
                      <p className="font-sans text-xs font-medium">{v.customerName}</p>
                    )}
                    {v.instagramHandle && (
                      <p className="font-sans text-[11px] text-[#C9A84C]">@{v.instagramHandle}</p>
                    )}
                    {v.product && (
                      <Link
                        to={`/product/${v.product._id}`}
                        className="inline-block mt-1.5 font-sans text-[10px] tracking-[0.18em] uppercase text-[#C9A84C] border-b border-[#C9A84C]/50"
                      >
                        {v.product.name} &rarr;
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Section 2: Moments with TANVO (Customer Photograph Gallery) */}
        {photos.length > 0 && (
          <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-10 bg-[#F4EDE0]/60 border-y border-[#C9A84C]/15">
            <div className="max-w-7xl mx-auto">
              <div className="mb-10">
                <span className="block font-sans text-[10px] tracking-[0.35em] uppercase text-[#780000] font-medium mb-1.5">
                  CAPTURED IN HERITAGE
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#0D0B0A]">
                  Moments with TANVO
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {photos.map((photo) => (
                  <article
                    key={photo._id}
                    className="bg-[#F9F5EE] border border-[#C9A84C]/20 rounded-xl overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/5] overflow-hidden bg-[#E9DFCE]">
                      <img
                        src={photo.mediaUrl}
                        alt={photo.customerName || 'TANVO Customer Moment'}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        {(photo.customerName || photo.instagramHandle) && (
                          <div className="flex items-center gap-2 mb-1.5">
                            {photo.customerName && (
                              <span className="font-sans text-xs font-semibold text-[#0D0B0A]">
                                {photo.customerName}
                              </span>
                            )}
                            {photo.instagramHandle && (
                              <span className="font-sans text-[11px] text-[#7A6A58]">
                                @{photo.instagramHandle}
                              </span>
                            )}
                          </div>
                        )}
                        {photo.caption && (
                          <p className="font-sans text-xs text-[#595550] leading-relaxed">
                            {photo.caption}
                          </p>
                        )}
                      </div>
                      {photo.product && (
                        <Link
                          to={`/product/${photo.product._id}`}
                          className="inline-block pt-2 font-sans text-[10px] tracking-[0.18em] uppercase text-[#780000] hover:text-[#0D0B0A]"
                        >
                          {photo.product.name} &rarr;
                        </Link>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Section 3 & 4: Their Stories, Their Words & Loved by Our Customers */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-10 max-w-7xl mx-auto">
          <div className="mb-10">
            <span className="block font-sans text-[10px] tracking-[0.35em] uppercase text-[#780000] font-medium mb-1.5">
              LOVED BY OUR CUSTOMERS
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#0D0B0A]">
              Their Stories, Their Words
            </h2>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="animate-spin text-[#C9A84C]" size={28} />
            </div>
          ) : reviews.length === 0 && photos.length === 0 && videos.length === 0 ? (
            <p className="font-sans text-sm text-[#595550] italic py-8">
              Customer stories and verified reviews will appear here as our community shares their moments.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <article
                  key={rev._id}
                  className="bg-[#F4EDE0] border border-[#C9A84C]/25 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-0.5 text-[#C9A84C]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={13}
                            fill={i < (rev.rating || 5) ? 'currentColor' : 'none'}
                          />
                        ))}
                      </div>
                      {rev.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase text-[#0D0B0A]/75 font-medium">
                          <CheckCircle2 size={11} className="text-[#780000]" />
                          Verified Purchase
                        </span>
                      )}
                    </div>

                    <p className="font-serif text-base text-[#0D0B0A] leading-relaxed mb-5">
                      &ldquo;{rev.caption}&rdquo;
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#C9A84C]/20 flex items-center justify-between gap-3">
                    <span className="font-sans text-xs font-semibold text-[#0D0B0A]">
                      {rev.customerName}
                    </span>
                    {rev.product && (
                      <Link
                        to={`/product/${rev.product._id}`}
                        className="font-sans text-[11px] text-[#780000] hover:underline truncate max-w-[160px]"
                      >
                        {rev.product.name}
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Section 5: Become a Part of the TANVO Family */}
        <section className="py-20 px-6 bg-[#0D0B0A] text-[#F9F5EE] text-center">
          <div className="max-w-2xl mx-auto">
            <span className="block font-sans text-[10px] tracking-[0.35em] uppercase text-[#C9A84C] mb-3">
              SHARE YOUR MOMENT
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal mb-4">
              Your Story Belongs Here.
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#F9F5EE]/80 leading-relaxed mb-8">
              Have a TANVO moment to share? We&apos;d love to see how you wear, style and experience our creations. Share your photographs, videos or thoughts and become a part of our growing family.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitSuccess(null);
                setSubmitError(null);
                setIsSubmitOpen(true);
              }}
              className="inline-flex items-center gap-2 bg-[#C9A84C] text-[#0D0B0A] px-7 py-3.5 font-sans text-xs tracking-[0.22em] uppercase font-semibold transition-colors hover:bg-[#F9F5EE]"
            >
              Share Your TANVO Story
            </button>
          </div>
        </section>
      </main>

      {/* Customer Story Submission Modal (Moderated) */}
      {isSubmitOpen && (
        <div className="fixed inset-0 z-[100] bg-black/65 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#F9F5EE] rounded-xl max-w-lg w-full max-h-[88dvh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#C9A84C]/25 flex-shrink-0">
              <h3 className="font-serif text-xl text-[#0D0B0A]">Share Your TANVO Story</h3>
              <button
                type="button"
                onClick={() => setIsSubmitOpen(false)}
                aria-label="Close submission modal"
                className="p-1 text-[#595550] hover:text-[#0D0B0A]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="overflow-y-auto p-5 space-y-4 flex-1">
              {submitSuccess ? (
                <div className="p-5 bg-emerald-50 border border-emerald-200 rounded text-center space-y-3">
                  <p className="font-serif text-lg text-emerald-900">Thank You!</p>
                  <p className="font-sans text-xs text-emerald-800">{submitSuccess}</p>
                  <button
                    type="button"
                    onClick={() => setIsSubmitOpen(false)}
                    className="px-5 py-2 bg-[#0D0B0A] text-[#F9F5EE] text-xs uppercase tracking-wider rounded"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form id="family-story-submit-form" onSubmit={handleSubmitStory} className="space-y-4">
                  {submitError && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
                      {submitError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-[#0D0B0A] mb-1">
                      What would you like to share?
                    </label>
                    <select
                      value={form.contentType}
                      onChange={(e) => setForm({ ...form, contentType: e.target.value as any })}
                      className="w-full px-3 py-2 border border-stone-300 rounded text-sm bg-white"
                    >
                      <option value="image">Photograph</option>
                      <option value="video">Short Video (9:16)</option>
                      <option value="review">Written Story / Testimonial</option>
                    </select>
                  </div>

                  {(form.contentType === 'image' || form.contentType === 'video') && (
                    <div>
                      <label className="block text-xs font-medium text-[#0D0B0A] mb-1">
                        Upload {form.contentType === 'video' ? 'Video (MP4/MOV, max 50MB)' : 'Photograph (JPG/PNG, max 10MB)'}
                      </label>
                      <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-stone-400 rounded cursor-pointer bg-white text-xs text-stone-600">
                        <Upload size={15} />
                        <span>{mediaFile ? mediaFile.name : 'Choose file...'}</span>
                        <input
                          type="file"
                          accept={form.contentType === 'video' ? 'video/mp4,video/quicktime,video/webm' : 'image/jpeg,image/png,image/webp'}
                          onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#0D0B0A] mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.customerName}
                        onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                        placeholder="e.g., Ananya Mishra"
                        className="w-full px-3 py-2 border border-stone-300 rounded text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0D0B0A] mb-1">
                        Instagram Handle (optional)
                      </label>
                      <input
                        type="text"
                        value={form.instagramHandle}
                        onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })}
                        placeholder="without @"
                        className="w-full px-3 py-2 border border-stone-300 rounded text-sm bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#0D0B0A] mb-1">
                      Your Story / Caption
                    </label>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={form.caption}
                      onChange={(e) => setForm({ ...form, caption: e.target.value })}
                      placeholder="Tell us about your TANVO moment..."
                      className="w-full px-3 py-2 border border-stone-300 rounded text-sm bg-white"
                    />
                  </div>

                  {products.length > 0 && (
                    <div>
                      <label className="block text-xs font-medium text-[#0D0B0A] mb-1">
                        Which TANVO piece are you wearing? (optional)
                      </label>
                      <select
                        value={form.product}
                        onChange={(e) => setForm({ ...form, product: e.target.value })}
                        className="w-full px-3 py-2 border border-stone-300 rounded text-sm bg-white"
                      >
                        <option value="">— Select product —</option>
                        {products.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <label className="flex items-start gap-2.5 p-3 bg-white border border-[#C9A84C]/30 rounded cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.consentGranted}
                      onChange={(e) => setForm({ ...form, consentGranted: e.target.checked })}
                      className="mt-0.5"
                    />
                    <span className="text-[11px] text-[#595550] leading-relaxed">
                      I grant TANVO permission to review and feature my submitted story, photograph, or video on TANVO&apos;s website and official platforms.
                    </span>
                  </label>
                </form>
              )}
            </div>

            {!submitSuccess && (
              <div className="flex items-center justify-end gap-3 px-5 py-3.5 border-t border-[#C9A84C]/25 bg-[#F9F5EE] flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsSubmitOpen(false)}
                  className="px-4 py-2 text-xs text-[#595550] hover:text-[#0D0B0A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="family-story-submit-form"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0D0B0A] text-[#F9F5EE] text-xs uppercase tracking-wider font-medium rounded hover:bg-[#780000] disabled:opacity-60"
                >
                  {submitting && <Loader2 size={14} className="animate-spin" />}
                  {submitting ? 'Submitting...' : 'Submit Story'}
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
