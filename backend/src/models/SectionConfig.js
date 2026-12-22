import mongoose from 'mongoose';

const sectionConfigSchema = new mongoose.Schema(
  {
    sectionKey: {
      type: String,
      required: true,
      unique: true,
      enum: ['hero', 'offers', 'brand', 'signature', 'cuisines', 'menu', 'gallery', 'story', 'testimonials', 'visit'],
      index: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    order: {
      type: Number,
      default: 0,
    },
    isEnabled: {
      type: Boolean,
      default: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
  },
  { timestamps: true }
);

sectionConfigSchema.index({ order: 1 });

export default mongoose.model('SectionConfig', sectionConfigSchema);
