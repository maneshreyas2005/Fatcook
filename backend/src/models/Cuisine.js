import mongoose from 'mongoose';

const cuisineSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Cuisine name is required'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [400, 'Description cannot exceed 400 characters'],
    },
    imageUrl: {
      type: String,
      required: [true, 'Cuisine image is required'],
      trim: true,
    },
    icon: {
      type: String,
      enum: ['UtensilsCrossed', 'Pizza', 'Utensils', 'Wheat', 'Sparkles', 'Leaf', 'Award'],
      default: 'UtensilsCrossed',
    },
    accentColor: {
      type: String,
      enum: ['fatcook-yellow', 'fatcook-magenta', 'warm-amber', 'deep-olive'],
      default: 'fatcook-yellow',
    },
    popularDishes: {
      type: [String],
      default: [],
    },
    menuCategory: {
      type: String,
      trim: true,
      default: '',
    },
    order: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
  },
  { timestamps: true }
);

cuisineSchema.index({ isPublished: 1, order: 1, createdAt: 1 });

export default mongoose.model('Cuisine', cuisineSchema);
