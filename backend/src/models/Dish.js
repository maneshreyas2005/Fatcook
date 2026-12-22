import mongoose from 'mongoose';

const dishSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Dish name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
    get: v => Math.round(v),
    set: v => Math.round(v)
  },
  discountedPrice: {
    type: Number,
    min: [0, 'Discounted price cannot be negative'],
    get: v => Math.round(v),
    set: v => Math.round(v),
    default: null
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  tags: [{
    type: String,
    enum: ['bestseller', 'chefspecial', 'newarrival', 'seasonal', 'vegetarian', 'jain', 'spicy', 'popular'],
    default: []
  }],
  isVegetarian: {
    type: Boolean,
    default: false
  },
  isJain: {
    type: Boolean,
    default: false
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  preparationTime: {
    type: String,
    default: '15-20 minutes'
  },
  imageUrl: {
    type: String,
    trim: true
  },
  imagePublicId: {
    type: String,
    trim: true
  },
  sortOrder: {
    type: Number,
    default: 0
  },
  allergens: [{
    type: String,
    enum: ['nuts', 'dairy', 'gluten', 'shellfish', 'eggs', 'soy', 'peanuts'],
    default: []
  }],
  cuisineType: {
    type: String,
    enum: ['north-indian', 'south-indian', 'chinese', 'continental', 'mexican', 'italian', 'street-food'],
    default: 'north-indian'
  },
  views: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    min: [0, 'Rating must be at least 0'],
    max: [5, 'Rating cannot exceed 5'],
    default: 0
  },
  reviewCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for common queries
dishSchema.index({ category: 1, isAvailable: 1 });
dishSchema.index({ tags: 1 });
dishSchema.index({ isAvailable: 1, sortOrder: 1 });
dishSchema.index({ cuisineType: 1 });

// Virtual for display price
dishSchema.virtual('displayPrice').get(function() {
  if (this.discountedPrice && this.discountedPrice < this.price) {
    return { original: this.price, discounted: this.discountedPrice, savings: this.price - this.discountedPrice };
  }
  return { original: this.price };
});

// Virtual for badge display
dishSchema.virtual('badges').get(function() {
  const badges = [];
  if (this.tags.includes('bestseller')) badges.push('Bestseller');
  if (this.tags.includes('chefspecial')) badges.push("Chef's Special");
  if (this.tags.includes('newarrival')) badges.push('New Arrival');
  if (this.tags.includes('seasonal')) badges.push('Seasonal');
  if (this.isVegetarian && !badges.includes('vegetarian')) badges.push('Veg');
  if (this.isJain) badges.push('Jain');
  return badges;
});

dishSchema.set('toJSON', { virtuals: true });
dishSchema.set('toObject', { virtuals: true });

export default mongoose.model('Dish', dishSchema);