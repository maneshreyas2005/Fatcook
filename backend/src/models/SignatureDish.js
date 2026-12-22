import mongoose from 'mongoose';

const signatureDishSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Dish name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [600, 'Description cannot exceed 600 characters'],
    },
    imageUrl: {
      type: String,
      required: [true, 'Dish image is required'],
      trim: true,
    },
    price: {
      type: Number,
      min: [0, 'Price cannot be negative'],
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    isVegetarian: {
      type: Boolean,
      default: true,
    },
    isJain: {
      type: Boolean,
      default: false,
    },
    isFavourite: {
      type: Boolean,
      default: false,
    },
    aspectClass: {
      type: String,
      enum: ['aspect-[4/5]', 'aspect-[4/3]', 'aspect-square', 'aspect-[3/4]'],
      default: 'aspect-[4/3]',
    },
    order: {
      type: Number,
      default: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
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
  {
    timestamps: true,
  }
);

signatureDishSchema.index({ isPublished: 1, order: 1, createdAt: 1 });
signatureDishSchema.index({ name: 'text', description: 'text', tags: 'text' });

export default mongoose.model('SignatureDish', signatureDishSchema);
