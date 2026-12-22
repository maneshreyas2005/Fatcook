import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 50 },
    color: {
      type: String,
      enum: ['fatcook-yellow', 'fatcook-magenta', 'warm-amber', 'deep-olive'],
      default: 'fatcook-yellow',
    },
  },
  { _id: false }
);

const storyPointSchema = new mongoose.Schema(
  {
    icon: {
      type: String,
      enum: ['Heart', 'Users', 'Leaf', 'Award', 'Star', 'Utensils'],
      default: 'Heart',
    },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 400 },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const timelineItemSchema = new mongoose.Schema(
  {
    year: { type: String, required: true, trim: true, maxlength: 20 },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    detail: { type: String, required: true, trim: true, maxlength: 400 },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const sectionContentSchema = new mongoose.Schema(
  {
    sectionKey: {
      type: String,
      required: true,
      unique: true,
      enum: ['brand', 'story'],
      index: true,
    },
    eyebrow: { type: String, trim: true, maxlength: 80, default: '' },
    heading: { type: String, trim: true, maxlength: 160, default: '' },
    subheading: { type: String, trim: true, maxlength: 400, default: '' },
    paragraphs: { type: [String], default: [] },
    badges: { type: [badgeSchema], default: [] },
    stat: {
      value: { type: String, trim: true, maxlength: 20, default: '' },
      label: { type: String, trim: true, maxlength: 80, default: '' },
    },
    imageUrl: { type: String, trim: true, default: '' },
    imageAlt: { type: String, trim: true, maxlength: 200, default: '' },
    storyPoints: { type: [storyPointSchema], default: [] },
    timeline: { type: [timelineItemSchema], default: [] },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
  },
  { timestamps: true }
);

export default mongoose.model('SectionContent', sectionContentSchema);
