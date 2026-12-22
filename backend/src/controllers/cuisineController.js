import path from 'path';
import Cuisine from '../models/Cuisine.js';
import { catchAsync, AppError } from '../middleware/errorHandler.js';
import { getFileUrl, deleteFile } from '../middleware/upload.js';

const parseBoolean = (val, fallback) => {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    if (val.toLowerCase() === 'true') return true;
    if (val.toLowerCase() === 'false') return false;
  }
  return fallback;
};

const parseList = (raw) => {
  if (Array.isArray(raw)) return raw.map((x) => String(x).trim()).filter(Boolean);
  if (typeof raw === 'string') {
    const t = raw.trim();
    if (!t) return [];
    if (t.startsWith('[')) {
      try {
        const parsed = JSON.parse(t);
        if (Array.isArray(parsed)) return parsed.map((x) => String(x).trim()).filter(Boolean);
      } catch {
        // Fall through
      }
    }
    return t.split(',').map((x) => x.trim()).filter(Boolean);
  }
  return [];
};

const slugify = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const removeLocalCuisineFile = (imageUrl) => {
  if (!imageUrl || !imageUrl.includes('/uploads/cuisines/')) return;
  const filename = path.basename(imageUrl.split('?')[0]);
  if (!filename) return;
  try {
    deleteFile(path.join('./uploads/cuisines', filename));
  } catch {
    // Non-fatal
  }
};

export const getPublicCuisines = catchAsync(async (req, res) => {
  const cuisines = await Cuisine.find({ isPublished: true })
    .sort({ order: 1, createdAt: 1 })
    .select('-createdBy -updatedBy');

  res.status(200).json({
    success: true,
    count: cuisines.length,
    data: cuisines,
  });
});

export const getAdminCuisines = catchAsync(async (req, res) => {
  const cuisines = await Cuisine.find().sort({ order: 1, createdAt: 1 });
  res.status(200).json({
    success: true,
    count: cuisines.length,
    data: cuisines,
  });
});

export const createCuisine = catchAsync(async (req, res, next) => {
  const imageUrl = req.file
    ? getFileUrl(req, req.file.filename, 'cuisines')
    : (req.body.imageUrl || '').trim();

  if (!imageUrl) {
    return next(new AppError('Please upload an image or provide an image URL', 400));
  }

  const last = await Cuisine.findOne().sort({ order: -1 }).select('order');
  const order = req.body.order !== undefined && req.body.order !== ''
    ? parseInt(req.body.order, 10) || 0
    : last ? last.order + 1 : 0;

  const name = req.body.name.trim();
  const cuisine = await Cuisine.create({
    name,
    slug: (req.body.slug || '').trim() || slugify(name),
    description: req.body.description.trim(),
    imageUrl,
    icon: req.body.icon || 'UtensilsCrossed',
    accentColor: req.body.accentColor || 'fatcook-yellow',
    popularDishes: parseList(req.body.popularDishes),
    menuCategory: (req.body.menuCategory || '').trim() || slugify(name),
    order,
    isPublished: parseBoolean(req.body.isPublished, true),
    createdBy: req.admin?._id,
    updatedBy: req.admin?._id,
  });

  res.status(201).json({
    success: true,
    message: 'Cuisine created successfully',
    data: cuisine,
  });
});

export const updateCuisine = catchAsync(async (req, res, next) => {
  const cuisine = await Cuisine.findById(req.params.id);
  if (!cuisine) {
    if (req.file) removeLocalCuisineFile(`/uploads/cuisines/${req.file.filename}`);
    return next(new AppError('Cuisine not found', 404));
  }

  if (req.file) {
    removeLocalCuisineFile(cuisine.imageUrl);
    cuisine.imageUrl = getFileUrl(req, req.file.filename, 'cuisines');
  } else if (typeof req.body.imageUrl === 'string' && req.body.imageUrl.trim()) {
    const nextUrl = req.body.imageUrl.trim();
    if (nextUrl !== cuisine.imageUrl) {
      removeLocalCuisineFile(cuisine.imageUrl);
      cuisine.imageUrl = nextUrl;
    }
  }

  if (typeof req.body.name === 'string') cuisine.name = req.body.name.trim();
  if (typeof req.body.slug === 'string' && req.body.slug.trim()) cuisine.slug = req.body.slug.trim();
  if (typeof req.body.description === 'string') cuisine.description = req.body.description.trim();
  if (req.body.icon) cuisine.icon = req.body.icon;
  if (req.body.accentColor) cuisine.accentColor = req.body.accentColor;
  if (req.body.popularDishes !== undefined) cuisine.popularDishes = parseList(req.body.popularDishes);
  if (typeof req.body.menuCategory === 'string') cuisine.menuCategory = req.body.menuCategory.trim();
  if (req.body.isPublished !== undefined) cuisine.isPublished = parseBoolean(req.body.isPublished, cuisine.isPublished);
  cuisine.updatedBy = req.admin?._id;

  await cuisine.save();

  res.status(200).json({
    success: true,
    message: 'Cuisine updated successfully',
    data: cuisine,
  });
});

export const reorderCuisines = catchAsync(async (req, res) => {
  const { orderedIds } = req.body;
  const ops = orderedIds.map((id, index) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { order: index, updatedBy: req.admin?._id } },
    },
  }));
  if (ops.length > 0) await Cuisine.bulkWrite(ops);
  const cuisines = await Cuisine.find().sort({ order: 1, createdAt: 1 });
  res.status(200).json({ success: true, data: cuisines });
});

export const toggleCuisinePublished = catchAsync(async (req, res, next) => {
  const cuisine = await Cuisine.findById(req.params.id);
  if (!cuisine) return next(new AppError('Cuisine not found', 404));
  cuisine.isPublished = !cuisine.isPublished;
  cuisine.updatedBy = req.admin?._id;
  await cuisine.save();
  res.status(200).json({
    success: true,
    message: `Cuisine ${cuisine.isPublished ? 'published' : 'hidden'}`,
    data: cuisine,
  });
});

export const deleteCuisine = catchAsync(async (req, res, next) => {
  const cuisine = await Cuisine.findById(req.params.id);
  if (!cuisine) return next(new AppError('Cuisine not found', 404));
  removeLocalCuisineFile(cuisine.imageUrl);
  await cuisine.deleteOne();
  res.status(200).json({ success: true, message: 'Cuisine deleted successfully' });
});
