import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema({
  // Restaurant Info
  restaurantName: {
    type: String,
    default: 'FATCOOK'
  },
  tagline: {
    type: String,
    default: 'A World of Flavours, Made to Be Shared'
  },
  description: {
    type: String,
    default: 'Pure vegetarian multi-cuisine family restaurant in Baner, Pune. Serving memorable meals since 2016.'
  },
  
  // Contact Info
  phoneNumbers: [{
    number: String,
    label: String
  }],
  email: {
    type: String,
    default: 'hello@fatcook.in'
  },
  whatsappNumber: {
    type: String,
    default: '7276007766'
  },
  address: {
    line1: String,
    line2: String,
    city: String,
    state: String,
    pincode: String,
    googleMapsUrl: String,
    googleMapsEmbedUrl: String
  },
  
  // Hours
  hours: {
    lunch: {
      open: String,
      close: String
    },
    dinner: {
      open: String,
      close: String
    },
    note: String
  },
  
  // Social Links
  socialLinks: {
    instagram: String,
    facebook: String,
    twitter: String,
    youtube: String
  },
  
  // Platform Links
  platformLinks: {
    zomato: String,
    swiggy: String
  },

  // Visit Us Feature Cards
  visitFeatures: [{
    icon: { type: String, default: 'Utensils' },
    title: { type: String, trim: true },
    description: { type: String, trim: true }
  }],
  
  // Brand Colors
  brandColors: {
    midnightBlack: { type: String, default: '#111111' },
    logoWhite: { type: String, default: '#F7F7F4' },
    fatcookYellow: { type: String, default: '#F5D000' },
    fatcookMagenta: { type: String, default: '#E50052' },
    editorialIvory: { type: String, default: '#F4EFE6' },
    warmAmber: { type: String, default: '#B8753D' },
    deepOlive: { type: String, default: '#344033' },
    softSand: { type: String, default: '#D8D0C3' }
  },
  
  // Features
  features: {
    jainFoodAvailable: { type: Boolean, default: true },
    onlineOrdering: { type: Boolean, default: true },
    tableBooking: { type: Boolean, default: true },
    privateDining: { type: Boolean, default: true },
    catering: { type: Boolean, default: true }
  },
  
  // SEO
  seo: {
    metaTitle: String,
    metaDescription: String,
    metaKeywords: [String],
    ogImage: String
  },
  
  // Maintenance
  maintenanceMode: {
    enabled: { type: Boolean, default: false },
    message: String
  },
  
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  }
}, {
  timestamps: true
});

// Ensure only one settings document exists
siteSettingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

export default mongoose.model('SiteSettings', siteSettingsSchema);