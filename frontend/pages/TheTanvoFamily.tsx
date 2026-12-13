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

  // Welcoming story-sharing modal state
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

  const validStories = stories.filter((s) => {
    if (s.contentType === 'review') return Boolean(s.caption);
    return Boolean(s.mediaUrl) && !s.mediaUrl.includes('instagram.com/');
  });

  const leadStory = validStories[0] || null;
  const remainingStories = validStories.slice(1);

  const handleSubmitStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    if (!form.customerName.trim()) {
      setSubmitError('Please share your name.');
      return;
    }

    if ((form.contentType === 'video' || form.contentType === 'image') && !mediaFile) {
      setSubmitError(`Please attach a ${form.contentType} to share.`);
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
        data.message || 'Thank you for sharing your moment with Team TANVO.'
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
      setSubmitError(err.response?.data?.message || 'Unable to submit right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F9F5EE] min-h-screen text-[#0D0B0A]">
      {/* Editorial Opening */}
      <header className="max-w-6xl mx-auto px-6 sm:px-10 pt-20 sm:pt-28 pb-14 sm:pb-20 border-b border-[#C9A84C]/25">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <span className="block font-sans text-[10px] sm:text-[11px] tracking-[0.38em] uppercase text-[#780000] font-medium mb-4">
              THE TANVO JOURNAL · PATRONS &amp; STORIES
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[68px] text-[#0D0B0A] font-normal tracking-tight leading-[1.06]">
              The TANVO Family
            </h1>
          </div>
          <div className="lg:col-span-4 space-y-3">
            <p className="font-serif text-lg sm:text-xl text-[#7A6A58] italic leading-snug">
              More than a purchase. A connection woven together.
            </p>
            <p className="font-sans text-xs sm:text-sm text-[#595550] leading-relaxed">
              Every saree has a story. Every person who wears it becomes a part of ours. Meet the people who make TANVO what it is.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 sm:px-10">
        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="animate-spin text-[#C9A84C]" size={28} />
          </div>
        ) : validStories.length === 0 ? (
          <section className="py-24 text-center max-w-xl mx-auto">
            <p className="font-serif text-2xl text-[#0D0B0A] mb-3">
              Our community journal is unfolding.
            </p>
            <p className="font-sans text-sm text-[#595550] leading-relaxed">
              As patrons share their moments in TANVO handloom, their stories and reflections will appear here.
            </p>
          </section>
        ) : (
          <>
            {/* Lead Editorial Spread */}
            {leadStory && (
              <section className="py-14 sm:py-20 border-b border-[#C9A84C]/20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                  <div className="lg:col-span-6">
                    {leadStory.contentType === 'video' ? (
                      <div className="aspect-[9/16] max-h-[560px] mx-auto lg:mx-0 overflow-hidden bg-[#0D0B0A]">
                        <video
                          src={leadStory.mediaUrl}
                          poster={leadStory.thumbnailUrl || undefined}
                          muted
                          autoPlay
                          loop
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : leadStory.contentType === 'image' ? (
                      <div className="aspect-[4/5] overflow-hidden bg-[#F4EDE0]">
                        <img
                          src={leadStory.mediaUrl}
                          alt={leadStory.customerName || 'TANVO Patron'}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="p-10 sm:p-14 bg-[#F4EDE0] border-l-2 border-[#C9A84C]">
                        <p className="font-serif text-2xl sm:text-3xl text-[#0D0B0A] leading-relaxed">
                          &ldquo;{leadStory.caption}&rdquo;
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-6 space-y-5">
                    <span className="block font-sans text-[10px] tracking-[0.35em] uppercase text-[#7A6A58]">
                      FEATURED PATRON
                    </span>

                    {leadStory.caption && leadStory.contentType !== 'review' && (
                      <blockquote className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#0D0B0A] leading-[1.3] font-normal">
                        &ldquo;{leadStory.caption}&rdquo;
                      </blockquote>
                    )}

                    <div className="pt-2 space-y-1.5">
                      <p className="font-sans text-sm font-medium text-[#0D0B0A]">
                        {leadStory.customerName}
                        {leadStory.instagramHandle && (
                          <span className="text-[#7A6A58] font-normal ml-2">
                            @{leadStory.instagramHandle}
                          </span>
                        )}
                      </p>

                      {leadStory.isVerifiedPurchase && (
                        <p className="inline-flex items-center gap-1.5 font-sans text-[11px] tracking-[0.12em] uppercase text-[#780000]">
                          <CheckCircle2 size={12} />
                          Verified Purchase
                        </p>
                      )}
                    </div>

                    {leadStory.product && (
                      <div className="pt-3">
                        <Link
                          to={`/product/${leadStory.product._id}`}
                          className="inline-flex items-center gap-2 font-sans text-xs tracking-[0.2em] uppercase text-[#0D0B0A] border-b border-[#C9A84C] pb-1 hover:text-[#780000] transition-colors"
                        >
                          <span>Worn: {leadStory.product.name}</span>
                          <span aria-hidden="true">&rarr;</span>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Cohesive Editorial Journal Stream (Videos, Photographs & Reflections Woven Together) */}
            {remainingStories.length > 0 && (
              <section className="py-16 sm:py-24">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-16 gap-y-16 sm:gap-y-24 items-start">
                  {remainingStories.map((story, idx) => {
                    const isOffset = idx % 2 === 1;

                    if (story.contentType === 'review') {
                      return (
                        <article
                          key={story._id}
                          className={`py-8 sm:py-10 px-6 sm:px-8 bg-[#F4EDE0]/70 border-l-2 border-[#C9A84C] ${
                            isOffset ? 'md:mt-14' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-5">
                            <div className="flex items-center gap-0.5 text-[#C9A84C]">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  size={12}
                                  fill={i < (story.rating || 5) ? 'currentColor' : 'none'}
                                />
                              ))}
                            </div>
                            {story.isVerifiedPurchase && (
                              <span className="inline-flex items-center gap-1 font-sans text-[10px] tracking-[0.14em] uppercase text-[#780000]">
                                <CheckCircle2 size={11} />
                                Verified Purchase
                              </span>
                            )}
                          </div>

                          <blockquote className="font-serif text-xl sm:text-2xl text-[#0D0B0A] leading-relaxed mb-6">
                            &ldquo;{story.caption}&rdquo;
                          </blockquote>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#C9A84C]/25">
                            <span className="font-sans text-xs font-medium text-[#0D0B0A]">
                              — {story.customerName}
                            </span>
                            {story.product && (
                              <Link
                                to={`/product/${story.product._id}`}
                                className="font-sans text-[11px] tracking-[0.15em] uppercase text-[#7A6A58] hover:text-[#780000] transition-colors"
                              >
                                {story.product.name} &rarr;
                              </Link>
                            )}
                          </div>
                        </article>
                      );
                    }

                    return (
                      <article
                        key={story._id}
                        className={`space-y-4 ${isOffset ? 'md:mt-14' : ''}`}
                      >
                        <div
                          className={`overflow-hidden bg-[#0D0B0A] ${
                            story.contentType === 'video' ? 'aspect-[9/16] max-h-[520px]' : 'aspect-[4/5]'
                          }`}
                        >
                          {story.contentType === 'video' ? (
                            <video
                              src={story.mediaUrl}
                              poster={story.thumbnailUrl || undefined}
                              muted
                              autoPlay
                              loop
                              playsInline
                              preload="metadata"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={story.mediaUrl}
                              alt={story.customerName || 'TANVO Patron'}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                            />
                          )}
                        </div>

                        <div className="space-y-2 pt-1">
                          {story.caption && (
                            <p className="font-serif text-lg sm:text-xl text-[#0D0B0A] leading-relaxed">
                              &ldquo;{story.caption}&rdquo;
                            </p>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <p className="font-sans text-xs text-[#595550]">
                              <span className="font-medium text-[#0D0B0A]">{story.customerName}</span>
                              {story.instagramHandle && (
                                <span className="text-[#7A6A58] ml-1.5">@{story.instagramHandle}</span>
                              )}
                            </p>

                            {story.product && (
                              <Link
                                to={`/product/${story.product._id}`}
                                className="font-sans text-[10px] tracking-[0.18em] uppercase text-[#780000] hover:text-[#0D0B0A] border-b border-[#C9A84C]/50 pb-0.5 transition-colors"
                              >
                                {story.product.name} &rarr;
                              </Link>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Warm Editorial Invitation */}
      <section className="py-20 sm:py-24 px-6 bg-[#F4EDE0] border-t border-[#C9A84C]/25 text-center">
        <div className="max-w-2xl mx-auto">
          <span className="block font-sans text-[10px] tracking-[0.35em] uppercase text-[#780000] font-medium mb-3">
            BECOME PART OF THE STORY
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#0D0B0A] font-normal mb-4">
            Your Story Belongs Here.
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#595550] leading-relaxed mb-8">
            Have a TANVO moment to share? We&apos;d love to see how you wear, style and experience our creations. Share your photographs, videos or thoughts and become a part of our growing family.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitSuccess(null);
              setSubmitError(null);
              setIsSubmitOpen(true);
            }}
            className="inline-flex items-center gap-2.5 bg-[#0D0B0A] text-[#F9F5EE] px-7 py-3.5 font-sans text-xs tracking-[0.22em] uppercase font-medium transition-colors duration-300 hover:bg-[#780000]"
          >
            Share Your TANVO Story
          </button>
        </div>
      </section>

      {/* Welcoming Story-Sharing Modal */}
      {isSubmitOpen && (
        <div className="fixed inset-0 z-[100] bg-black/55 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#F9F5EE] rounded-lg max-w-md w-full max-h-[88dvh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#C9A84C]/25 flex-shrink-0">
              <div>
                <h3 className="font-serif text-xl text-[#0D0B0A]">Share Your Moment</h3>
                <p className="font-sans text-[11px] text-[#7A6A58]">
                  A note for Team TANVO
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

            <div className="overflow-y-auto p-5 space-y-4 flex-1">
              {submitSuccess ? (
                <div className="p-5 bg-white border border-[#C9A84C]/30 rounded text-center space-y-3">
                  <p className="font-serif text-xl text-[#0D0B0A]">With Gratitude</p>
                  <p className="font-sans text-xs text-[#595550] leading-relaxed">{submitSuccess}</p>
                  <button
                    type="button"
                    onClick={() => setIsSubmitOpen(false)}
                    className="px-5 py-2 bg-[#0D0B0A] text-[#F9F5EE] text-xs uppercase tracking-wider"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form id="family-story-submit-form" onSubmit={handleSubmitStory} className="space-y-4">
                  {submitError && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
                      {submitError}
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
                        Instagram (optional)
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
                      Your Reflection
                    </label>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={form.caption}
                      onChange={(e) => setForm({ ...form, caption: e.target.value })}
                      placeholder="How did wearing TANVO feel?"
                      className="w-full px-3 py-2 border border-stone-300 rounded text-sm bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#0D0B0A] mb-1">
                        Share Type
                      </label>
                      <select
                        value={form.contentType}
                        onChange={(e) => setForm({ ...form, contentType: e.target.value as any })}
                        className="w-full px-3 py-2 border border-stone-300 rounded text-sm bg-white"
                      >
                        <option value="image">Photograph</option>
                        <option value="video">Short Video</option>
                        <option value="review">Written Note</option>
                      </select>
                    </div>

                    {products.length > 0 && (
                      <div>
                        <label className="block text-xs font-medium text-[#0D0B0A] mb-1">
                          Piece Worn (optional)
                        </label>
                        <select
                          value={form.product}
                          onChange={(e) => setForm({ ...form, product: e.target.value })}
                          className="w-full px-3 py-2 border border-stone-300 rounded text-sm bg-white"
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
                    <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-stone-400 rounded cursor-pointer bg-white text-xs text-stone-600">
                      <Upload size={15} />
                      <span>{mediaFile ? mediaFile.name : `Attach ${form.contentType}...`}</span>
                      <input
                        type="file"
                        accept={form.contentType === 'video' ? 'video/mp4,video/quicktime,video/webm' : 'image/jpeg,image/png,image/webp'}
                        onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                    </label>
                  )}

                  <label className="flex items-start gap-2.5 p-3 bg-white border border-[#C9A84C]/30 rounded cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.consentGranted}
                      onChange={(e) => setForm({ ...form, consentGranted: e.target.checked })}
                      className="mt-0.5"
                    />
                    <span className="text-[11px] text-[#595550] leading-relaxed">
                      I&apos;m happy for TANVO to feature my story, photograph, or video on TANVO&apos;s website and official platforms.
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
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0D0B0A] text-[#F9F5EE] text-xs uppercase tracking-wider font-medium hover:bg-[#780000] disabled:opacity-60"
                >
                  {submitting && <Loader2 size={14} className="animate-spin" />}
                  {submitting ? 'Sending...' : 'Send to TANVO'}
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
