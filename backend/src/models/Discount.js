import mongoose from 'mongoose';

const discountSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Discount name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  code: {
    type: String,
    required: [true, 'Discount code is required'],
    unique: true,
    uppercase: true,
    trim: true,
    maxlength: [20, 'Code cannot exceed 20 characters'],
    match: [/^[A-Z0-9]+$/, 'Code must contain only uppercase letters and numbers']
  },
  discountType: {
    type: String,
    enum: ['percentage', 'flat'],
    required: [true, 'Discount type is required']
  },
  discountValue: {
    type: Number,
    required: [true, 'Discount value is required'],
    min: [1, 'Discount value must be at least 1'],
    // Max validation will be handled conditionally
  },
  minOrderAmount: {
    type: Number,
    default: 0,
    min: [0, 'Minimum order amount cannot be negative']
  },
  maxDiscountAmount: {
    type: Number,
    min: [0, 'Maximum discount amount cannot be negative']
  },
  validFrom: {
    type: Date,
    required: [true, 'Valid from date is required']
  },
  validUntil: {
    type: Date,
    required: [true, 'Valid until date is required']
  },
  applicableSections: [{
    type: String,
    enum: ['hero', 'brand', 'signature', 'cuisines', 'gallery', 'story', 'visit', 'all']
  }],
  isPublished: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  usageLimit: {
    type: Number,
    default: 0 // 0 = unlimited
  },
  usageCount: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },
  publishedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Custom validation for discountValue based on discountType
discountSchema.path('discountValue').validate(function(value) {
  if (this.discountType === 'percentage' && value > 100) {
    return false;
  }
  return true;
}, 'Percentage discount cannot exceed 100%');

// Indexes
discountSchema.index({ code: 1 });
discountSchema.index({ validFrom: 1, validUntil: 1 });
discountSchema.index({ isPublished: 1, isActive: 1 });
discountSchema.index({ createdAt: -1 });

// Virtual for status
discountSchema.virtual('status').get(function() {
  const now = new Date();
  if (!this.isPublished || !this.isActive) return 'draft';
  if (now < this.validFrom) return 'scheduled';
  if (now > this.validUntil) return 'expired';
  if (this.usageLimit > 0 && this.usageCount >= this.usageLimit) return 'exhausted';
  return 'valid';
});

// Virtual for isValid
discountSchema.virtual('isValid').get(function() {
  const now = new Date();
  return this.isPublished && 
         this.isActive && 
         now >= this.validFrom && 
         now <= this.validUntil &&
         (this.usageLimit === 0 || this.usageCount < this.usageLimit);
});

// Ensure virtuals are serialized
discountSchema.set('toJSON', { virtuals: true });
discountSchema.set('toObject', { virtuals: true });

export default mongoose.model('Discount', discountSchema);