import mongoose from 'mongoose';

const customerStorySchema = new mongoose.Schema(
  {
    contentType: {
      type: String,
      enum: ['video', 'image', 'review'],
      required: [true, 'Content type is required'],
    },
    source: {
      type: String,
      enum: ['instagram', 'whatsapp', 'admin', 'website'],
      required: [true, 'Source is required'],
    },
    customerName: {
      type: String,
      trim: true,
      maxlength: [100, 'Customer name cannot exceed 100 characters'],
      default: '',
    },
    instagramHandle: {
      type: String,
      trim: true,
      maxlength: [60, 'Instagram handle cannot exceed 60 characters'],
      default: '',
    },
    caption: {
      type: String,
      trim: true,
      maxlength: [500, 'Caption cannot exceed 500 characters'],
      default: '',
    },
    mediaUrl: {
      type: String,
      trim: true,
      default: '',
    },
    thumbnailUrl: {
      type: String,
      trim: true,
      default: '',
    },
    cloudinaryPublicId: {
      type: String,
      trim: true,
      default: '',
    },
    cloudinaryResourceType: {
      type: String,
      enum: ['image', 'video', ''],
      default: '',
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    review: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Review',
      default: null,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    consentGranted: {
      type: Boolean,
      default: false,
    },
    consentDate: {
      type: Date,
      default: null,
    },
    consentMethod: {
      type: String,
      enum: ['whatsapp', 'instagram_dm', 'email', 'written', 'website_terms', 'other', ''],
      default: '',
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Enforce consent requirement before publishing
customerStorySchema.pre('save', function (next) {
  if (this.isPublished && !this.consentGranted) {
    return next(new Error('Customer consent must be recorded before publishing a story.'));
  }
  next();
});

customerStorySchema.index({ isPublished: 1, displayOrder: 1, createdAt: -1 });
customerStorySchema.index({ source: 1, isPublished: 1 });

const CustomerStory = mongoose.model('CustomerStory', customerStorySchema);
export default CustomerStory;
