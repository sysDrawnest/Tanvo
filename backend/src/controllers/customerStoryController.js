import CustomerStory from '../models/CustomerStory.js';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import cloudinary from '../config/cloudinary.js';
import { uploadToCloudinary } from '../middleware/upload.js';

const parseBoolean = (val, defaultValue = false) => {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    if (val.toLowerCase() === 'true') return true;
    if (val.toLowerCase() === 'false') return false;
  }
  return defaultValue;
};

const buildOptimizedVideoUrl = (publicId, fallbackUrl) => {
  if (!publicId) return fallbackUrl;
  return cloudinary.url(publicId, {
    resource_type: 'video',
    secure: true,
    transformation: [
      { width: 720, crop: 'limit' },
      { quality: 'auto', fetch_format: 'auto', video_codec: 'auto' },
    ],
  });
};

const buildVideoPosterUrl = (publicId) => {
  if (!publicId) return '';
  return cloudinary.url(publicId, {
    resource_type: 'video',
    format: 'jpg',
    secure: true,
    transformation: [
      { width: 720, crop: 'limit' },
      { quality: 'auto', fetch_format: 'auto' },
      { start_offset: '0' },
    ],
  });
};

const buildOptimizedImageUrl = (publicId, fallbackUrl) => {
  if (!publicId) return fallbackUrl;
  return cloudinary.url(publicId, {
    resource_type: 'image',
    secure: true,
    transformation: [
      { width: 900, crop: 'limit' },
      { quality: 'auto', fetch_format: 'auto' },
    ],
  });
};

const destroyCloudinaryAsset = async (publicId, resourceType = 'image') => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType === 'video' ? 'video' : 'image',
    });
  } catch (err) {
    console.error('Failed to delete Cloudinary asset:', publicId, err.message);
  }
};

const normalizeExternalMediaUrl = (rawUrl, contentType) => {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Convert Google Drive share links to direct media URLs
  const driveFileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  const driveOpenMatch = trimmed.match(/drive\.google\.com\/open\?id=([^&]+)/i);
  const driveId = driveFileMatch?.[1] || driveOpenMatch?.[1];

  if (driveId) {
    return contentType === 'image'
      ? `https://drive.google.com/uc?export=view&id=${driveId}`
      : `https://drive.google.com/uc?export=download&id=${driveId}`;
  }

  return trimmed;
};

// @desc    Get published customer stories + genuine approved product reviews for storefront
// @route   GET /api/customer-stories
// @access  Public
export const getPublicCustomerStories = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(40, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [stories, totalStories] = await Promise.all([
      CustomerStory.find({ isPublished: true, consentGranted: true })
        .select('-consentGranted -consentDate -consentMethod -cloudinaryPublicId -cloudinaryResourceType')
        .populate('product', 'name slug images price category')
        .populate({
          path: 'review',
          select: 'rating comment isVerifiedPurchase user createdAt',
          populate: { path: 'user', select: 'name' },
        })
        .sort({ isFeatured: -1, displayOrder: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      CustomerStory.countDocuments({ isPublished: true, consentGranted: true }),
    ]);

    // Collect review IDs already linked in CustomerStory to avoid duplicates
    const linkedReviewIds = stories
      .filter((s) => s.review && s.review._id)
      .map((s) => s.review._id);

    // Normalize stories so review-backed stories carry verified-purchase flag accurately
    const normalizedStories = stories.map((story) => ({
      _id: story._id,
      contentType: story.contentType,
      source: story.source,
      customerName: story.customerName || story.review?.user?.name || '',
      instagramHandle: story.instagramHandle || '',
      caption: story.caption || story.review?.comment || '',
      mediaUrl: story.mediaUrl || '',
      thumbnailUrl: story.thumbnailUrl || '',
      product: story.product || null,
      rating: story.rating || story.review?.rating || null,
      isVerifiedPurchase: Boolean(story.review?.isVerifiedPurchase),
      isFeatured: Boolean(story.isFeatured),
      createdAt: story.createdAt,
    }));

    // On page 1, append genuine approved website reviews not already linked to a CustomerStory
    let reviewCards = [];
    if (page === 1) {
      const remainingSlots = Math.max(0, limit - normalizedStories.length);
      if (remainingSlots > 0) {
        const approvedReviews = await Review.find({
          status: 'approved',
          ...(linkedReviewIds.length > 0 ? { _id: { $nin: linkedReviewIds } } : {}),
        })
          .populate('user', 'name')
          .populate('product', 'name slug images price category')
          .sort({ isVerifiedPurchase: -1, createdAt: -1 })
          .limit(Math.min(8, remainingSlots))
          .lean();

        reviewCards = approvedReviews
          .filter((r) => r.comment && r.product)
          .map((r) => ({
            _id: `review-${r._id}`,
            contentType: 'review',
            source: 'website',
            customerName: r.user?.name || 'TANVO Patron',
            instagramHandle: '',
            caption: r.comment,
            mediaUrl: r.images?.[0]?.url || '',
            thumbnailUrl: r.images?.[0]?.url || '',
            product: r.product,
            rating: r.rating,
            isVerifiedPurchase: Boolean(r.isVerifiedPurchase),
            isFeatured: false,
            createdAt: r.createdAt,
          }));
      }
    }

    const combined = [...normalizedStories, ...reviewCards];

    res.json({
      success: true,
      stories: combined,
      pagination: {
        page,
        limit,
        total: totalStories + reviewCards.length,
        pages: Math.ceil(totalStories / limit) || 1,
      },
    });
  } catch (error) {
    console.error('Error fetching public customer stories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load customer stories',
    });
  }
};

// @desc    Public customer story submission (saved as unpublished draft for admin moderation)
// @route   POST /api/customer-stories/submit
// @access  Public
export const submitPublicCustomerStory = async (req, res) => {
  try {
    const {
      contentType = 'image',
      customerName = '',
      instagramHandle = '',
      caption = '',
      product = null,
      consentGranted,
    } = req.body;

    if (!customerName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your name.',
      });
    }

    if (!['video', 'image', 'review'].includes(contentType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid content type.',
      });
    }

    const parsedConsent = parseBoolean(consentGranted, false);
    const mediaFile = req.files?.media?.[0];

    if ((contentType === 'video' || contentType === 'image') && !mediaFile) {
      return res.status(400).json({
        success: false,
        message: `Please upload a ${contentType} file.`,
      });
    }

    if (contentType === 'review' && !caption.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please share your story or testimonial.',
      });
    }

    let mediaUrl = '';
    let thumbnailUrl = '';
    let cloudinaryPublicId = '';
    let cloudinaryResourceType = '';

    if (mediaFile) {
      const isVideo = mediaFile.mimetype.startsWith('video/');
      const resourceType = isVideo ? 'video' : 'image';
      const uploadResult = await uploadToCloudinary(mediaFile.buffer, {
        folder: 'tanvo/customer-stories/submissions',
        resource_type: resourceType,
      });

      cloudinaryPublicId = uploadResult.public_id;
      cloudinaryResourceType = resourceType;

      if (isVideo) {
        mediaUrl = buildOptimizedVideoUrl(uploadResult.public_id, uploadResult.secure_url);
        thumbnailUrl = buildVideoPosterUrl(uploadResult.public_id);
      } else {
        mediaUrl = buildOptimizedImageUrl(uploadResult.public_id, uploadResult.secure_url);
        thumbnailUrl = mediaUrl;
      }
    }

    await CustomerStory.create({
      contentType,
      source: 'website',
      customerName: customerName.trim(),
      instagramHandle: instagramHandle.trim().replace(/^@+/, ''),
      caption: caption.trim(),
      mediaUrl,
      thumbnailUrl,
      cloudinaryPublicId,
      cloudinaryResourceType,
      product: product || null,
      consentGranted: parsedConsent,
      consentDate: parsedConsent ? new Date() : null,
      consentMethod: parsedConsent ? 'website_terms' : '',
      isPublished: false, // Always requires admin moderation
      isFeatured: false,
      displayOrder: 99,
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your story has been submitted for review by Team TANVO.',
    });
  } catch (error) {
    console.error('Error submitting public customer story:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to submit your story.',
    });
  }
};

// @desc    Get all customer stories for Admin Dashboard
// @route   GET /api/admin/customer-stories
// @access  Private/Admin
export const getAdminCustomerStories = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.source && req.query.source !== 'all') {
      filter.source = req.query.source;
    }
    if (req.query.contentType && req.query.contentType !== 'all') {
      filter.contentType = req.query.contentType;
    }
    if (req.query.isPublished === 'true') filter.isPublished = true;
    if (req.query.isPublished === 'false') filter.isPublished = false;
    if (req.query.consentGranted === 'true') filter.consentGranted = true;
    if (req.query.consentGranted === 'false') filter.consentGranted = false;

    const [stories, total] = await Promise.all([
      CustomerStory.find(filter)
        .populate('product', 'name slug images price category')
        .populate('review', 'rating comment isVerifiedPurchase')
        .sort({ displayOrder: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      CustomerStory.countDocuments(filter),
    ]);

    res.json({
      success: true,
      stories,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error('Error fetching admin customer stories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customer stories',
    });
  }
};

// @desc    Create a new customer story (with Cloudinary upload)
// @route   POST /api/admin/customer-stories
// @access  Private/Admin
export const createCustomerStory = async (req, res) => {
  try {
    const {
      contentType,
      source,
      customerName = '',
      instagramHandle = '',
      caption = '',
      product = null,
      review = null,
      rating = null,
      consentGranted,
      consentDate,
      consentMethod = '',
      isPublished,
      isFeatured,
      displayOrder,
    } = req.body;

    if (!['video', 'image', 'review'].includes(contentType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid contentType. Must be video, image, or review.',
      });
    }

    if (!['instagram', 'whatsapp', 'admin', 'website'].includes(source)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid source. Must be instagram, whatsapp, admin, or website.',
      });
    }

    const parsedConsentGranted = parseBoolean(consentGranted, false);
    const parsedIsPublished = parseBoolean(isPublished, false);
    const parsedIsFeatured = parseBoolean(isFeatured, false);

    if (parsedIsPublished && !parsedConsentGranted) {
      return res.status(400).json({
        success: false,
        message: 'Customer consent must be recorded before publishing a story.',
      });
    }

    if (product) {
      const productExists = await Product.exists({ _id: product });
      if (!productExists) {
        return res.status(400).json({
          success: false,
          message: 'Linked product does not exist.',
        });
      }
    }

    const mediaFile = req.files?.media?.[0];
    const thumbnailFile = req.files?.thumbnail?.[0];

    let mediaUrl = normalizeExternalMediaUrl(req.body.mediaUrl || '', contentType);
    let thumbnailUrl = normalizeExternalMediaUrl(req.body.thumbnailUrl || '', 'image');
    let cloudinaryPublicId = '';
    let cloudinaryResourceType = '';

    if ((contentType === 'video' || contentType === 'image') && !mediaFile && !mediaUrl) {
      return res.status(400).json({
        success: false,
        message: `Please upload a ${contentType} file or provide a valid media URL.`,
      });
    }

    if (!mediaFile && mediaUrl && contentType === 'image' && !thumbnailUrl) {
      thumbnailUrl = mediaUrl;
    }

    if (mediaFile) {
      const isVideo = mediaFile.mimetype.startsWith('video/');
      if (isVideo && mediaFile.size > 50 * 1024 * 1024) {
        return res.status(400).json({ success: false, message: 'Video exceeds 50MB limit.' });
      }
      if (!isVideo && mediaFile.size > 10 * 1024 * 1024) {
        return res.status(400).json({ success: false, message: 'Image exceeds 10MB limit.' });
      }

      const resourceType = isVideo ? 'video' : 'image';
      const uploadResult = await uploadToCloudinary(mediaFile.buffer, {
        folder: 'tanvo/customer-stories',
        resource_type: resourceType,
      });

      cloudinaryPublicId = uploadResult.public_id;
      cloudinaryResourceType = resourceType;

      if (isVideo) {
        mediaUrl = buildOptimizedVideoUrl(uploadResult.public_id, uploadResult.secure_url);
        thumbnailUrl = buildVideoPosterUrl(uploadResult.public_id);
      } else {
        mediaUrl = buildOptimizedImageUrl(uploadResult.public_id, uploadResult.secure_url);
        thumbnailUrl = mediaUrl;
      }
    }

    if (thumbnailFile) {
      const thumbUpload = await uploadToCloudinary(thumbnailFile.buffer, {
        folder: 'tanvo/customer-stories/thumbnails',
        resource_type: 'image',
      });
      thumbnailUrl = buildOptimizedImageUrl(thumbUpload.public_id, thumbUpload.secure_url);
    }

    const story = await CustomerStory.create({
      contentType,
      source,
      customerName: customerName.trim(),
      instagramHandle: instagramHandle.trim().replace(/^@+/, ''),
      caption: caption.trim(),
      mediaUrl,
      thumbnailUrl,
      cloudinaryPublicId,
      cloudinaryResourceType,
      product: product || null,
      review: review || null,
      rating: rating ? Number(rating) : null,
      consentGranted: parsedConsentGranted,
      consentDate: parsedConsentGranted ? (consentDate ? new Date(consentDate) : new Date()) : null,
      consentMethod: parsedConsentGranted ? consentMethod : '',
      isPublished: parsedIsPublished,
      isFeatured: parsedIsFeatured,
      displayOrder: Number.isFinite(Number(displayOrder)) ? Number(displayOrder) : 0,
    });

    const populatedStory = await CustomerStory.findById(story._id)
      .populate('product', 'name slug images price category')
      .lean();

    res.status(201).json({
      success: true,
      story: populatedStory,
    });
  } catch (error) {
    console.error('Error creating customer story:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create customer story',
    });
  }
};

// @desc    Update an existing customer story
// @route   PUT /api/admin/customer-stories/:id
// @access  Private/Admin
export const updateCustomerStory = async (req, res) => {
  try {
    const story = await CustomerStory.findById(req.params.id);
    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Customer story not found',
      });
    }

    const {
      contentType,
      source,
      customerName,
      instagramHandle,
      caption,
      product,
      rating,
      consentGranted,
      consentDate,
      consentMethod,
      isPublished,
      isFeatured,
      displayOrder,
    } = req.body;

    if (contentType !== undefined) story.contentType = contentType;
    if (source !== undefined) story.source = source;
    if (customerName !== undefined) story.customerName = customerName.trim();
    if (instagramHandle !== undefined) story.instagramHandle = instagramHandle.trim().replace(/^@+/, '');
    if (caption !== undefined) story.caption = caption.trim();
    if (product !== undefined) story.product = product || null;
    if (rating !== undefined) story.rating = rating ? Number(rating) : null;
    if (isFeatured !== undefined) story.isFeatured = parseBoolean(isFeatured, story.isFeatured);
    if (displayOrder !== undefined && Number.isFinite(Number(displayOrder))) {
      story.displayOrder = Number(displayOrder);
    }

    if (consentGranted !== undefined) {
      story.consentGranted = parseBoolean(consentGranted, story.consentGranted);
      if (!story.consentGranted) {
        story.isPublished = false;
        story.consentDate = null;
        story.consentMethod = '';
      } else {
        story.consentDate = consentDate ? new Date(consentDate) : story.consentDate || new Date();
        if (consentMethod !== undefined) story.consentMethod = consentMethod;
      }
    } else if (consentMethod !== undefined && story.consentGranted) {
      story.consentMethod = consentMethod;
    }

    if (isPublished !== undefined) {
      const nextPublished = parseBoolean(isPublished, story.isPublished);
      if (nextPublished && !story.consentGranted) {
        return res.status(400).json({
          success: false,
          message: 'Customer consent must be recorded before publishing a story.',
        });
      }
      story.isPublished = nextPublished;
    }

    const mediaFile = req.files?.media?.[0];
    const thumbnailFile = req.files?.thumbnail?.[0];

    if (mediaFile) {
      // Remove previous Cloudinary asset if present
      if (story.cloudinaryPublicId) {
        await destroyCloudinaryAsset(story.cloudinaryPublicId, story.cloudinaryResourceType);
      }

      const isVideo = mediaFile.mimetype.startsWith('video/');
      const resourceType = isVideo ? 'video' : 'image';
      const uploadResult = await uploadToCloudinary(mediaFile.buffer, {
        folder: 'tanvo/customer-stories',
        resource_type: resourceType,
      });

      story.cloudinaryPublicId = uploadResult.public_id;
      story.cloudinaryResourceType = resourceType;

      if (isVideo) {
        story.mediaUrl = buildOptimizedVideoUrl(uploadResult.public_id, uploadResult.secure_url);
        story.thumbnailUrl = buildVideoPosterUrl(uploadResult.public_id);
      } else {
        story.mediaUrl = buildOptimizedImageUrl(uploadResult.public_id, uploadResult.secure_url);
        story.thumbnailUrl = story.mediaUrl;
      }
    }

    if (thumbnailFile) {
      const thumbUpload = await uploadToCloudinary(thumbnailFile.buffer, {
        folder: 'tanvo/customer-stories/thumbnails',
        resource_type: 'image',
      });
      story.thumbnailUrl = buildOptimizedImageUrl(thumbUpload.public_id, thumbUpload.secure_url);
    } else if (!mediaFile && req.body.mediaUrl !== undefined) {
      const nextMediaUrl = normalizeExternalMediaUrl(req.body.mediaUrl, story.contentType);
      if (nextMediaUrl && nextMediaUrl !== story.mediaUrl) {
        if (story.cloudinaryPublicId) {
          await destroyCloudinaryAsset(story.cloudinaryPublicId, story.cloudinaryResourceType);
          story.cloudinaryPublicId = '';
          story.cloudinaryResourceType = '';
        }
        story.mediaUrl = nextMediaUrl;
        if (story.contentType === 'image' && !req.body.thumbnailUrl) {
          story.thumbnailUrl = nextMediaUrl;
        }
      }
      if (req.body.thumbnailUrl !== undefined) {
        story.thumbnailUrl = normalizeExternalMediaUrl(req.body.thumbnailUrl, 'image');
      }
    } else if (req.body.thumbnailUrl !== undefined) {
      story.thumbnailUrl = normalizeExternalMediaUrl(req.body.thumbnailUrl, 'image');
    }

    await story.save();

    const updatedStory = await CustomerStory.findById(story._id)
      .populate('product', 'name slug images price category')
      .lean();

    res.json({
      success: true,
      story: updatedStory,
    });
  } catch (error) {
    console.error('Error updating customer story:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update customer story',
    });
  }
};

// @desc    Publish or unpublish a customer story
// @route   PATCH /api/admin/customer-stories/:id/publish
// @access  Private/Admin
export const togglePublishCustomerStory = async (req, res) => {
  try {
    const story = await CustomerStory.findById(req.params.id);
    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Customer story not found',
      });
    }

    const nextPublished =
      req.body.isPublished !== undefined
        ? parseBoolean(req.body.isPublished, !story.isPublished)
        : !story.isPublished;

    if (nextPublished && !story.consentGranted) {
      return res.status(400).json({
        success: false,
        message: 'Customer consent must be recorded before publishing a story.',
      });
    }

    story.isPublished = nextPublished;
    await story.save();

    res.json({
      success: true,
      story,
    });
  } catch (error) {
    console.error('Error toggling publish status:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update publication status',
    });
  }
};

// @desc    Batch update display order
// @route   PUT /api/admin/customer-stories/reorder
// @access  Private/Admin
export const reorderCustomerStories = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Items array is required for reordering.',
      });
    }

    const bulkOps = items
      .filter((item) => item && item.id && Number.isFinite(Number(item.displayOrder)))
      .map((item) => ({
        updateOne: {
          filter: { _id: item.id },
          update: { $set: { displayOrder: Number(item.displayOrder) } },
        },
      }));

    if (bulkOps.length > 0) {
      await CustomerStory.bulkWrite(bulkOps);
    }

    res.json({
      success: true,
      message: 'Display order updated',
    });
  } catch (error) {
    console.error('Error reordering customer stories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reorder customer stories',
    });
  }
};

// @desc    Delete a customer story and clean up Cloudinary asset
// @route   DELETE /api/admin/customer-stories/:id
// @access  Private/Admin
export const deleteCustomerStory = async (req, res) => {
  try {
    const story = await CustomerStory.findById(req.params.id);
    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Customer story not found',
      });
    }

    if (story.cloudinaryPublicId) {
      await destroyCloudinaryAsset(story.cloudinaryPublicId, story.cloudinaryResourceType);
    }

    await story.deleteOne();

    res.json({
      success: true,
      message: 'Customer story deleted',
    });
  } catch (error) {
    console.error('Error deleting customer story:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete customer story',
    });
  }
};
