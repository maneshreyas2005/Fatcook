import mongoose from 'mongoose';

const festivalSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Festival name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  imageUrl: {
    type: String,
    trim: true
  },
  badgeColor: {
    type: String,
    enum: ['fatcook-yellow', 'fatcook-magenta', 'warm-amber', 'deep-olive'],
    default: 'fatcook-yellow'
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  priority: {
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

// Indexes
festivalSchema.index({ startDate: 1, endDate: 1 });
festivalSchema.index({ isPublished: 1, isActive: 1 });
festivalSchema.index({ priority: -1, createdAt: -1 });

// Virtual for status
festivalSchema.virtual('status').get(function() {
  const now = new Date();
  if (!this.isPublished || !this.isActive) return 'draft';
  if (now < this.startDate) return 'upcoming';
  if (now > this.endDate) return 'ended';
  return 'active';
});

// Ensure virtuals are serialized
festivalSchema.set('toJSON', { virtuals: true });
festivalSchema.set('toObject', { virtuals: true });

export default mongoose.model('Festival', festivalSchema);