import SectionConfig from '../models/SectionConfig.js';
import { catchAsync, AppError } from '../middleware/errorHandler.js';

const DEFAULT_SECTIONS = [
  { sectionKey: 'hero', label: 'Hero Showcase', description: 'Main full-screen hero slider & headline', order: 0, isEnabled: true },
  { sectionKey: 'offers', label: 'Active Offers & Festivals', description: 'Auto-shows active promotions when running', order: 1, isEnabled: true },
  { sectionKey: 'brand', label: 'Brand Introduction', description: 'Restaurant introduction & philosophy', order: 2, isEnabled: true },
  { sectionKey: 'signature', label: 'Signature Dishes', description: 'Pinterest-style featured dishes masonry', order: 3, isEnabled: true },
  { sectionKey: 'cuisines', label: 'Explore Cuisines', description: '5 culinary tradition cards', order: 4, isEnabled: true },
  { sectionKey: 'menu', label: 'Interactive Menu Book', description: 'Book-style menu with page turns', order: 5, isEnabled: true },
  { sectionKey: 'gallery', label: 'Restaurant Gallery', description: 'Food & ambiance photo gallery', order: 6, isEnabled: true },
  { sectionKey: 'story', label: 'Our Story & Timeline', description: 'Values & milestone timeline', order: 7, isEnabled: true },
  { sectionKey: 'testimonials', label: 'Testimonials', description: 'Verified guest reviews', order: 8, isEnabled: true },
  { sectionKey: 'visit', label: 'Visit Us & Map', description: 'Location, hours, phone & map', order: 9, isEnabled: true },
];

const ensureDefaults = async () => {
  const count = await SectionConfig.countDocuments();
  if (count === 0) {
    await SectionConfig.insertMany(DEFAULT_SECTIONS);
  }
  return SectionConfig.find().sort({ order: 1 });
};

// Public: Get ordered section visibility & order
export const getPublicSectionLayout = catchAsync(async (req, res) => {
  const sections = await ensureDefaults();
  res.status(200).json({
    success: true,
    data: sections.map((s) => ({
      sectionKey: s.sectionKey,
      label: s.label,
      order: s.order,
      isEnabled: s.isEnabled,
    })),
  });
});

// Admin: Get full section layout config
export const getAdminSectionLayout = catchAsync(async (req, res) => {
  const sections = await ensureDefaults();
  res.status(200).json({ success: true, data: sections });
});

// Admin: Reorder sections
export const reorderSectionLayout = catchAsync(async (req, res) => {
  const { orderedKeys } = req.body;
  const ops = orderedKeys.map((sectionKey, index) => ({
    updateOne: {
      filter: { sectionKey },
      update: { $set: { order: index, updatedBy: req.admin?._id } },
    },
  }));
  if (ops.length > 0) await SectionConfig.bulkWrite(ops);
  const sections = await SectionConfig.find().sort({ order: 1 });
  res.status(200).json({ success: true, message: 'Section order updated', data: sections });
});

// Admin: Toggle section enabled/disabled
export const toggleSectionEnabled = catchAsync(async (req, res, next) => {
  const section = await SectionConfig.findOne({ sectionKey: req.params.key });
  if (!section) return next(new AppError('Section not found', 404));
  section.isEnabled = !section.isEnabled;
  section.updatedBy = req.admin?._id;
  await section.save();
  res.status(200).json({
    success: true,
    message: `${section.label} ${section.isEnabled ? 'enabled' : 'hidden'}`,
    data: section,
  });
});
