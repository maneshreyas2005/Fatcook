import mongoose from 'mongoose';

const sectionImageSchema = new mongoose.Schema({
  sectionId: {
    type: String,
    required: [true, 'Section ID is required'],
    enum: ['hero', 'brand', 'signature', 'cuisines', 'gallery', 'story', 'visit'],
    index: true
  },
  imageUrl: {
    type: String,
    required: [true, 'Image URL is required']
  },
  altText: {
    type: String,
    trim: true,
    maxlength: [200, 'Alt text cannot exceed 200 characters']
  },
  caption: {
    type: String,
    trim: true,
    maxlength: [500, 'Caption cannot exceed 500 characters']
  },
  category: {
    type: String,
    enum: ['Interior', 'Food', 'Atmosphere', 'General'],
    default: 'General'
  },
  size: {
    type: String,
    enum: ['small', 'medium', 'large'],
    default: 'medium'
  },
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  metadata: {
    width: Number,
    height: Number,
    size: Number,
    mimeType: String
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  }
}, {
  timestamps: true
});

// Compound index for section ordering
sectionImageSchema.index({ sectionId: 1, order: 1 });
sectionImageSchema.index({ sectionId: 1, isActive: 1 });

export default mongoose.model('SectionImage', sectionImageSchema);