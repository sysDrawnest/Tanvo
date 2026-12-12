import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Video,
  Image as ImageIcon,
  Star,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Upload,
  X,
  ArrowUp,
  ArrowDown,
  Loader2,
  Play,
  Copy,
  Check,
} from 'lucide-react';
import API from '../../services/api';

interface ProductOption {
  _id: string;
  name: string;
  images?: Array<{ url: string }>;
  price?: number;
  category?: string;
}

interface CustomerStory {
  _id: string;
  contentType: 'video' | 'image' | 'review';
  source: 'instagram' | 'whatsapp' | 'admin' | 'website';
  customerName: string;
  instagramHandle: string;
  caption: string;
  mediaUrl: string;
  thumbnailUrl: string;
  product?: ProductOption | null;
  rating?: number | null;
  consentGranted: boolean;
  consentDate?: string | null;
  consentMethod: string;
  isPublished: boolean;
  isFeatured: boolean;
  displayOrder: number;
  createdAt: string;
}

const INITIAL_FORM = {
  contentType: 'video' as 'video' | 'image' | 'review',
  source: 'whatsapp' as 'instagram' | 'whatsapp' | 'admin' | 'website',
  customerName: '',
  instagramHandle: '',
  caption: '',
  product: '',
  rating: '',
  consentGranted: false,
  consentDate: new Date().toISOString().split('T')[0],
  consentMethod: 'whatsapp',
  isPublished: false,
  isFeatured: false,
  displayOrder: 0,
};

const AdminCustomerStories: React.FC = () => {
  const [stories, setStories] = useState<CustomerStory[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [sourceFilter, setSourceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Modal & Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStory, setEditingStory] = useState<CustomerStory | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string>('');
  const [previewStory, setPreviewStory] = useState<CustomerStory | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const followUpEmailText = `Hello!

Thank you for bringing TANVO into your wardrobe!

We'd love to know how you liked your purchase. If you have a moment, please leave a review on our website or share your experience on social media.

If possible, we'd also love to see a few pictures or a short video of you with your new purchase. Your feedback helps us understand our customers better and show others the joy of wearing TANVO.

With your permission, we may feature your review, photos or videos on TANVO's official platforms.

Thank you for being a part of our journey!

Team TANVO`;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(followUpEmailText);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const fetchStories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params: Record<string, string> = { limit: '50' };
      if (sourceFilter !== 'all') params.source = sourceFilter;
      if (typeFilter !== 'all') params.contentType = typeFilter;
      if (statusFilter === 'published') params.isPublished = 'true';
      if (statusFilter === 'draft') params.isPublished = 'false';

      const { data } = await API.get('/admin/customer-stories', { params });
      setStories(data.stories || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load customer stories');
    } finally {
      setLoading(false);
    }
  }, [sourceFilter, statusFilter, typeFilter]);

  const fetchProducts = useCallback(async () => {
    try {
      const { data } = await API.get('/products', { params: { limit: 100 } });
      setProducts(data.products || []);
    } catch (err) {
      console.error('Failed to load products for linking:', err);
    }
  }, []);

  useEffect(() => {
    fetchStories();
  }, [fetchStories]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const openCreateModal = () => {
    setEditingStory(null);
    setForm({
      ...INITIAL_FORM,
      displayOrder: stories.length,
    });
    setMediaFile(null);
    setThumbnailFile(null);
    setMediaPreview('');
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (story: CustomerStory) => {
    setEditingStory(story);
    setForm({
      contentType: story.contentType,
      source: story.source,
      customerName: story.customerName || '',
      instagramHandle: story.instagramHandle || '',
      caption: story.caption || '',
      product: story.product?._id || '',
      rating: story.rating ? String(story.rating) : '',
      consentGranted: story.consentGranted,
      consentDate: story.consentDate
        ? new Date(story.consentDate).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
      consentMethod: story.consentMethod || 'whatsapp',
      isPublished: story.isPublished,
      isFeatured: story.isFeatured,
      displayOrder: story.displayOrder || 0,
    });
    setMediaFile(null);
    setThumbnailFile(null);
    setMediaPreview(story.mediaUrl || story.thumbnailUrl || '');
    setError(null);
    setIsModalOpen(true);
  };

  const handleMediaFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaFile(file);
    const objectUrl = URL.createObjectURL(file);
    setMediaPreview(objectUrl);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.isPublished && !form.consentGranted) {
      setError('Customer consent must be recorded before publishing.');
      return;
    }

    if (!editingStory && (form.contentType === 'video' || form.contentType === 'image') && !mediaFile) {
      setError(`Please upload a ${form.contentType} file.`);
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('contentType', form.contentType);
      formData.append('source', form.source);
      formData.append('customerName', form.customerName);
      formData.append('instagramHandle', form.instagramHandle);
      formData.append('caption', form.caption);
      if (form.product) formData.append('product', form.product);
      if (form.rating) formData.append('rating', form.rating);
      formData.append('consentGranted', String(form.consentGranted));
      if (form.consentGranted) {
        formData.append('consentDate', form.consentDate);
        formData.append('consentMethod', form.consentMethod);
      }
      formData.append('isPublished', String(form.isPublished));
      formData.append('isFeatured', String(form.isFeatured));
      formData.append('displayOrder', String(form.displayOrder));

      if (mediaFile) formData.append('media', mediaFile);
      if (thumbnailFile) formData.append('thumbnail', thumbnailFile);

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
      };

      if (editingStory) {
        await API.put(`/admin/customer-stories/${editingStory._id}`, formData, config);
      } else {
        await API.post('/admin/customer-stories', formData, config);
      }

      setIsModalOpen(false);
      fetchStories();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save customer story');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (story: CustomerStory) => {
    if (!story.isPublished && !story.consentGranted) {
      alert('Cannot publish without recorded customer consent. Edit the story to record consent first.');
      return;
    }

    try {
      await API.patch(`/admin/customer-stories/${story._id}/publish`, {
        isPublished: !story.isPublished,
      });
      fetchStories();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update publication status');
    }
  };

  const handleDelete = async (story: CustomerStory) => {
    if (!window.confirm('Delete this customer story permanently? Associated Cloudinary media will also be removed.')) {
      return;
    }

    try {
      await API.delete(`/admin/customer-stories/${story._id}`);
      fetchStories();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete story');
    }
  };

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= stories.length) return;

    const updated = [...stories];
    const [moved] = updated.splice(index, 1);
    updated.splice(swapIndex, 0, moved);

    const payload = updated.map((item, idx) => ({
      id: item._id,
      displayOrder: idx,
    }));

    setStories(updated.map((item, idx) => ({ ...item, displayOrder: idx })));

    try {
      await API.put('/admin/customer-stories/reorder', { items: payload });
    } catch (err) {
      console.error('Reorder failed:', err);
      fetchStories();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif text-[#173B45]">Customer Stories</h1>
          <p className="text-sm text-stone-500 mt-1">
            Manage WhatsApp testimonials, Instagram reels, and curated community stories for “Worn, Loved &amp; Shared”.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B43F3F] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#93272a] transition-colors"
        >
          <Plus size={16} />
          Add Customer Story
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-3 sm:p-4 rounded border border-stone-200 grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 border border-stone-200 rounded text-sm bg-white"
          aria-label="Filter by source"
        >
          <option value="all">All Sources</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="instagram">Instagram</option>
          <option value="admin">Admin Upload</option>
          <option value="website">Website Review</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 border border-stone-200 rounded text-sm bg-white"
          aria-label="Filter by content type"
        >
          <option value="all">All Types</option>
          <option value="video">Video (9:16)</option>
          <option value="image">Photograph</option>
          <option value="review">Review</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 border border-stone-200 rounded text-sm bg-white"
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Unpublished / Draft</option>
        </select>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded">
          {error}
        </div>
      )}

      {/* Stories Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-[#C9A84C]" size={32} />
        </div>
      ) : stories.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded p-12 text-center">
          <p className="text-stone-600 font-medium mb-2">No customer stories found</p>
          <p className="text-xs text-stone-400 mb-6">
            Upload a vertical video or customer photograph to start curating “Worn, Loved &amp; Shared”.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#173B45] text-white text-xs uppercase tracking-wider rounded"
          >
            <Plus size={14} /> Add First Story
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {stories.map((story, idx) => (
            <div
              key={story._id}
              className="bg-white border border-stone-200 rounded overflow-hidden flex flex-col justify-between shadow-sm"
            >
              <div>
                {/* Media Preview Header */}
                <div className="relative h-56 bg-stone-900 overflow-hidden">
                  {story.thumbnailUrl || story.mediaUrl ? (
                    <img
                      src={story.thumbnailUrl || story.mediaUrl}
                      alt={story.customerName || 'Customer story'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-400 text-xs">
                      No Media Preview
                    </div>
                  )}

                  {story.contentType === 'video' && (
                    <button
                      type="button"
                      onClick={() => setPreviewStory(story)}
                      className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/40 transition-colors"
                      aria-label="Preview video"
                    >
                      <span className="w-12 h-12 rounded-full bg-white/90 text-[#0D0B0A] flex items-center justify-center shadow">
                        <Play size={18} className="ml-0.5" />
                      </span>
                    </button>
                  )}

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 bg-black/70 text-white text-[10px] uppercase tracking-wider rounded">
                      {story.source}
                    </span>
                    <span className="px-2 py-0.5 bg-[#C9A84C] text-[#0D0B0A] text-[10px] font-semibold uppercase tracking-wider rounded inline-flex items-center gap-1">
                      {story.contentType === 'video' ? <Video size={10} /> : story.contentType === 'image' ? <ImageIcon size={10} /> : <Star size={10} />}
                      {story.contentType}
                    </span>
                    {story.isFeatured && (
                      <span className="px-2 py-0.5 bg-[#780000] text-white text-[10px] uppercase tracking-wider rounded">
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="absolute top-3 right-3">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded ${
                        story.isPublished
                          ? 'bg-emerald-600 text-white'
                          : 'bg-stone-700 text-stone-200'
                      }`}
                    >
                      {story.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-stone-900 text-sm">
                        {story.customerName || 'Anonymous Patron'}
                      </h3>
                      {story.instagramHandle && (
                        <p className="text-xs text-stone-500">@{story.instagramHandle}</p>
                      )}
                    </div>
                    <span className="text-[11px] text-stone-400 font-mono">
                      Order #{story.displayOrder}
                    </span>
                  </div>

                  {story.caption && (
                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                      {story.caption}
                    </p>
                  )}

                  {story.product && (
                    <div className="flex items-center gap-2 pt-1">
                      {story.product.images?.[0]?.url && (
                        <img
                          src={story.product.images[0].url}
                          alt={story.product.name}
                          className="w-7 h-7 object-cover rounded border border-stone-200"
                        />
                      )}
                      <span className="text-xs text-[#173B45] font-medium truncate">
                        {story.product.name}
                      </span>
                    </div>
                  )}

                  {/* Consent Status */}
                  <div className="pt-1">
                    {story.consentGranted ? (
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-1 rounded">
                        <CheckCircle2 size={12} />
                        Consent recorded ({story.consentMethod || 'verified'})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-amber-700 bg-amber-50 px-2 py-1 rounded">
                        <AlertTriangle size={12} />
                        Consent required before publishing
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="px-4 py-3 bg-stone-50 border-t border-stone-200 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMoveOrder(idx, 'up')}
                    disabled={idx === 0}
                    className="p-1.5 text-stone-500 hover:text-stone-900 disabled:opacity-30"
                    title="Move earlier"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveOrder(idx, 'down')}
                    disabled={idx === stories.length - 1}
                    className="p-1.5 text-stone-500 hover:text-stone-900 disabled:opacity-30"
                    title="Move later"
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(story)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded border transition-colors ${
                      story.isPublished
                        ? 'border-stone-300 text-stone-700 hover:bg-stone-100'
                        : 'border-emerald-600 text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    {story.isPublished ? <EyeOff size={13} /> : <Eye size={13} />}
                    {story.isPublished ? 'Unpublish' : 'Publish'}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(story)}
                    className="p-1.5 text-stone-600 hover:text-[#173B45]"
                    title="Edit story"
                  >
                    <Edit2 size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(story)}
                    className="p-1.5 text-red-600 hover:text-red-800"
                    title="Delete story"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Video Preview Modal */}
      {previewStory && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="relative w-full max-w-sm bg-black rounded overflow-hidden">
            <button
              type="button"
              onClick={() => setPreviewStory(null)}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center"
              aria-label="Close preview"
            >
              <X size={16} />
            </button>
            <video
              src={previewStory.mediaUrl}
              poster={previewStory.thumbnailUrl}
              controls
              playsInline
              className="w-full aspect-[9/16] object-cover"
            />
          </div>
        </div>
      )}

      {/* Create / Edit Modal — Mobile-responsive above admin bottom bar */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-xl sm:rounded max-w-2xl w-full max-h-[85dvh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-stone-200 px-4 sm:px-6 py-3.5 flex-shrink-0">
              <h2 className="text-lg sm:text-xl font-serif text-[#173B45]">
                {editingStory ? 'Edit Customer Story' : 'Add Customer Story'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-stone-400 hover:text-stone-700"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-6 space-y-4 flex-1">

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
                {error}
              </div>
            )}

            <form id="customer-story-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Content Type
                  </label>
                  <select
                    value={form.contentType}
                    onChange={(e) =>
                      setForm({ ...form, contentType: e.target.value as any })
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded text-sm"
                  >
                    <option value="video">Vertical Video (9:16)</option>
                    <option value="image">Customer Photograph</option>
                    <option value="review">Curated Review</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Source
                  </label>
                  <select
                    value={form.source}
                    onChange={(e) =>
                      setForm({ ...form, source: e.target.value as any })
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded text-sm"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="instagram">Instagram</option>
                    <option value="admin">Admin Upload</option>
                    <option value="website">Website</option>
                  </select>
                </div>
              </div>

              {/* Media Upload */}
              {(form.contentType === 'video' || form.contentType === 'image') && (
                <div className="space-y-3 p-4 bg-stone-50 border border-stone-200 rounded">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      {form.contentType === 'video'
                        ? 'Upload Vertical Video (MP4/MOV/WebM, max 50MB)'
                        : 'Upload Customer Photograph (JPEG/PNG/WebP, max 10MB)'}
                    </label>
                    <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-stone-300 rounded cursor-pointer hover:border-[#B43F3F] bg-white text-xs text-stone-600">
                      <Upload size={15} />
                      <span>{mediaFile ? mediaFile.name : 'Choose media file...'}</span>
                      <input
                        type="file"
                        accept={
                          form.contentType === 'video'
                            ? 'video/mp4,video/quicktime,video/webm'
                            : 'image/jpeg,image/png,image/webp'
                        }
                        onChange={handleMediaFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {form.contentType === 'video' && (
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Optional Custom Poster Thumbnail (auto-generated if omitted)
                      </label>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                        className="text-xs text-stone-600"
                      />
                    </div>
                  )}

                  {mediaPreview && (
                    <div className="mt-2">
                      {form.contentType === 'video' ? (
                        <video
                          src={mediaPreview}
                          controls
                          className="h-40 rounded object-cover"
                        />
                      ) : (
                        <img
                          src={mediaPreview}
                          alt="Preview"
                          className="h-40 rounded object-cover"
                        />
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Customer Display Name
                  </label>
                  <input
                    type="text"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    placeholder="e.g., Ananya Mishra"
                    className="w-full px-3 py-2 border border-stone-300 rounded text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Instagram Handle (optional)
                  </label>
                  <input
                    type="text"
                    value={form.instagramHandle}
                    onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })}
                    placeholder="ananya.drapes (without @)"
                    className="w-full px-3 py-2 border border-stone-300 rounded text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Caption / Testimonial
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.caption}
                  onChange={(e) => setForm({ ...form, caption: e.target.value })}
                  placeholder="Share the story or customer quote..."
                  className="w-full px-3 py-2 border border-stone-300 rounded text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Link to TANVO Product (optional)
                  </label>
                  <select
                    value={form.product}
                    onChange={(e) => setForm({ ...form, product: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded text-sm"
                  >
                    <option value="">— No linked product —</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) =>
                      setForm({ ...form, displayOrder: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded text-sm"
                  />
                </div>
              </div>

              {/* Consent Management */}
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.consentGranted}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        consentGranted: e.target.checked,
                        isPublished: e.target.checked ? form.isPublished : false,
                      })
                    }
                    className="mt-0.5"
                  />
                  <span className="text-xs text-stone-800 font-medium">
                    Customer Consent Granted — Explicit permission has been obtained from the customer to publish this media/handle on TANVO.
                  </span>
                </label>

                {form.consentGranted && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-6">
                    <div>
                      <label className="block text-[11px] font-medium text-stone-600 mb-1">
                        Consent Method
                      </label>
                      <select
                        value={form.consentMethod}
                        onChange={(e) =>
                          setForm({ ...form, consentMethod: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 border border-stone-300 rounded text-xs bg-white"
                      >
                        <option value="whatsapp">WhatsApp Message</option>
                        <option value="instagram_dm">Instagram DM</option>
                        <option value="email">Email</option>
                        <option value="written">Written / Signed</option>
                        <option value="website_terms">Website Terms</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-stone-600 mb-1">
                        Consent Date
                      </label>
                      <input
                        type="date"
                        value={form.consentDate}
                        onChange={(e) =>
                          setForm({ ...form, consentDate: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 border border-stone-300 rounded text-xs bg-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Publication & Featured */}
              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-stone-800 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={!form.consentGranted}
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm({ ...form, isPublished: e.target.checked })
                    }
                  />
                  <span>Publish to Storefront</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-medium text-stone-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) =>
                      setForm({ ...form, isFeatured: e.target.checked })
                    }
                  />
                  <span>Featured Story</span>
                </label>
              </div>

            </form>
            </div>

            {/* Sticky Footer — always visible on mobile */}
            <div className="flex items-center justify-end gap-3 px-4 sm:px-6 py-3.5 border-t border-stone-200 bg-white flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="customer-story-form"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B43F3F] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#93272a] disabled:opacity-60"
              >
                {submitting && <Loader2 size={14} className="animate-spin" />}
                {submitting
                  ? 'Uploading & Saving...'
                  : editingStory
                  ? 'Save Changes'
                  : 'Create Story'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TANVO Customer Journey & Follow-Up Email Guide */}
      <div className="bg-white border border-stone-200 rounded p-4 sm:p-6 space-y-6">
        <div>
          <h2 className="text-lg sm:text-xl font-serif text-[#173B45]">
            TANVO Customer Journey
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            How customer stories are collected, approved, and featured on TANVO.
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <li className="p-3.5 bg-[#F9F5EE] border border-[#C9A84C]/25 rounded space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B43F3F]">
              1. Customer purchases a saree
            </span>
            <p className="text-xs text-stone-600 leading-relaxed">
              Order is delivered successfully. If they put a review then it&apos;s perfect.
            </p>
          </li>
          <li className="p-3.5 bg-[#F9F5EE] border border-[#C9A84C]/25 rounded space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B43F3F]">
              2. TANVO sends a follow-up email
            </span>
            <p className="text-xs text-stone-600 leading-relaxed">
              Thank them and invite them to review their purchase.
            </p>
          </li>
          <li className="p-3.5 bg-[#F9F5EE] border border-[#C9A84C]/25 rounded space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B43F3F]">
              3. Customer shares a review or photograph
            </span>
            <p className="text-xs text-stone-600 leading-relaxed">
              Make sharing photographs and videos optional.
            </p>
          </li>
          <li className="p-3.5 bg-[#F9F5EE] border border-[#C9A84C]/25 rounded space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B43F3F]">
              4. TANVO requests promotional permission
            </span>
            <p className="text-xs text-stone-600 leading-relaxed">
              Ask whether the customer is happy for TANVO to feature their content.
            </p>
          </li>
          <li className="p-3.5 bg-[#F9F5EE] border border-[#C9A84C]/25 rounded space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B43F3F]">
              5. Content gets featured
            </span>
            <p className="text-xs text-stone-600 leading-relaxed">
              Approved content appears on the website, Instagram or promotional displays.
            </p>
          </li>
        </ol>

        {/* Follow-Up Email Template */}
        <div className="border-t border-stone-200 pt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#173B45]">
              Follow-Up Email Template
            </h3>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 rounded hover:bg-stone-50 text-stone-700"
            >
              {copiedEmail ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
              {copiedEmail ? 'Copied!' : 'Copy Email'}
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-xs text-stone-700 bg-stone-50 border border-stone-200 rounded p-4 leading-relaxed">
            {followUpEmailText}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default AdminCustomerStories;
