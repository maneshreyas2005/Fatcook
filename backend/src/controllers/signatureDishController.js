import path from 'path';
import SignatureDish from '../models/SignatureDish.js';
import { catchAsync, AppError } from '../middleware/errorHandler.js';
import { getFileUrl, deleteFile } from '../middleware/upload.js';

const parseBoolean = (value, fallback) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;
  }
  return fallback;
};

const parseTags = (raw) => {
  if (Array.isArray(raw)) {
    return raw.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((t) => String(t).trim()).filter(Boolean);
        }
      } catch {
        // Fall through to comma-split
      }
    }
    return trimmed
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
};

const parsePrice = (raw) => {
  if (raw === '' || raw === null || raw === undefined) return null;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : null;
};

const removeLocalDishFile = (imageUrl) => {
  if (!imageUrl || !imageUrl.includes('/uploads/dishes/')) return;
  const filename = path.basename(imageUrl.split('?')[0]);
  if (!filename) return;
  try {
    deleteFile(path.join('./uploads/dishes', filename));
  } catch {
    // Non-fatal cleanup error
  }
};

// Public: Get all published signature dishes sorted by order
export const getPublicSignatureDishes = catchAsync(async (req, res) => {
  const dishes = await SignatureDish.find({ isPublished: true })
    .sort({ order: 1, createdAt: 1 })
    .select('-createdBy -updatedBy');

  res.status(200).json({
    success: true,
    count: dishes.length,
    data: dishes,
  });
});

// Admin: Get all signature dishes with optional filters and pagination
export const getAdminSignatureDishes = catchAsync(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const skip = (page - 1) * limit;

  const query = {};

  if (req.query.isPublished === 'true' || req.query.isPublished === 'false') {
    query.isPublished = req.query.isPublished === 'true';
  }
  if (req.query.isAvailable === 'true' || req.query.isAvailable === 'false') {
    query.isAvailable = req.query.isAvailable === 'true';
  }
  if (req.query.tag && req.query.tag.trim()) {
    query.tags = req.query.tag.trim();
  }
  if (req.query.search && req.query.search.trim()) {
    const regex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { description: regex }, { tags: regex }];
  }

  const [dishes, total] = await Promise.all([
    SignatureDish.find(query)
      .sort({ order: 1, createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email'),
    SignatureDish.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: dishes.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: dishes,
  });
});

// Admin: Get single signature dish
export const getAdminSignatureDish = catchAsync(async (req, res, next) => {
  const dish = await SignatureDish.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email');

  if (!dish) {
    return next(new AppError('Signature dish not found', 404));
  }

  res.status(200).json({
    success: true,
    data: dish,
  });
});

// Admin: Create signature dish
export const createSignatureDish = catchAsync(async (req, res, next) => {
  const imageUrl = req.file
    ? getFileUrl(req, req.file.filename, 'dishes')
    : (req.body.imageUrl || '').trim();

  if (!imageUrl) {
    return next(new AppError('Please upload an image or provide an image URL', 400));
  }

  let order;
  if (req.body.order !== undefined && req.body.order !== '') {
    order = parseInt(req.body.order, 10) || 0;
  } else {
    const lastDish = await SignatureDish.findOne().sort({ order: -1 }).select('order');
    order = lastDish ? lastDish.order + 1 : 0;
  }

  const dish = await SignatureDish.create({
    name: req.body.name.trim(),
    description: req.body.description.trim(),
    imageUrl,
    price: parsePrice(req.body.price),
    tags: parseTags(req.body.tags),
    isVegetarian: parseBoolean(req.body.isVegetarian, true),
    isJain: parseBoolean(req.body.isJain, false),
    isFavourite: parseBoolean(req.body.isFavourite, false),
    aspectClass: req.body.aspectClass || 'aspect-[4/3]',
    order,
    isAvailable: parseBoolean(req.body.isAvailable, true),
    isPublished: parseBoolean(req.body.isPublished, true),
    createdBy: req.admin?._id,
    updatedBy: req.admin?._id,
  });

  res.status(201).json({
    success: true,
    message: 'Signature dish created successfully',
    data: dish,
  });
});

// Admin: Update signature dish
export const updateSignatureDish = catchAsync(async (req, res, next) => {
  const dish = await SignatureDish.findById(req.params.id);

  if (!dish) {
    if (req.file) {
      removeLocalDishFile(`/uploads/dishes/${req.file.filename}`);
    }
    return next(new AppError('Signature dish not found', 404));
  }

  if (req.file) {
    removeLocalDishFile(dish.imageUrl);
    dish.imageUrl = getFileUrl(req, req.file.filename, 'dishes');
  } else if (typeof req.body.imageUrl === 'string' && req.body.imageUrl.trim()) {
    const nextUrl = req.body.imageUrl.trim();
    if (nextUrl !== dish.imageUrl) {
      removeLocalDishFile(dish.imageUrl);
      dish.imageUrl = nextUrl;
    }
  }

  if (typeof req.body.name === 'string') dish.name = req.body.name.trim();
  if (typeof req.body.description === 'string') dish.description = req.body.description.trim();
  if (req.body.price !== undefined) dish.price = parsePrice(req.body.price);
  if (req.body.tags !== undefined) dish.tags = parseTags(req.body.tags);
  if (req.body.isVegetarian !== undefined) dish.isVegetarian = parseBoolean(req.body.isVegetarian, dish.isVegetarian);
  if (req.body.isJain !== undefined) dish.isJain = parseBoolean(req.body.isJain, dish.isJain);
  if (req.body.isFavourite !== undefined) dish.isFavourite = parseBoolean(req.body.isFavourite, dish.isFavourite);
  if (req.body.aspectClass) dish.aspectClass = req.body.aspectClass;
  if (req.body.order !== undefined && req.body.order !== '') dish.order = parseInt(req.body.order, 10) || 0;
  if (req.body.isAvailable !== undefined) dish.isAvailable = parseBoolean(req.body.isAvailable, dish.isAvailable);
  if (req.body.isPublished !== undefined) dish.isPublished = parseBoolean(req.body.isPublished, dish.isPublished);
  dish.updatedBy = req.admin?._id;

  await dish.save();

  res.status(200).json({
    success: true,
    message: 'Signature dish updated successfully',
    data: dish,
  });
});

// Admin: Reorder signature dishes
export const reorderSignatureDishes = catchAsync(async (req, res) => {
  const { orderedIds } = req.body;

  const ops = orderedIds.map((id, index) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { order: index, updatedBy: req.admin?._id } },
    },
  }));

  if (ops.length > 0) {
    await SignatureDish.bulkWrite(ops);
  }

  const dishes = await SignatureDish.find().sort({ order: 1, createdAt: 1 });

  res.status(200).json({
    success: true,
    message: 'Signature dishes reordered successfully',
    data: dishes,
  });
});

// Admin: Toggle published status
export const toggleDishPublished = catchAsync(async (req, res, next) => {
  const dish = await SignatureDish.findById(req.params.id);
  if (!dish) {
    return next(new AppError('Signature dish not found', 404));
  }

  dish.isPublished = !dish.isPublished;
  dish.updatedBy = req.admin?._id;
  await dish.save();

  res.status(200).json({
    success: true,
    message: `Dish ${dish.isPublished ? 'published' : 'moved to draft'}`,
    data: dish,
  });
});

// Admin: Toggle availability status
export const toggleDishAvailability = catchAsync(async (req, res, next) => {
  const dish = await SignatureDish.findById(req.params.id);
  if (!dish) {
    return next(new AppError('Signature dish not found', 404));
  }

  dish.isAvailable = !dish.isAvailable;
  dish.updatedBy = req.admin?._id;
  await dish.save();

  res.status(200).json({
    success: true,
    message: `Dish marked as ${dish.isAvailable ? 'available' : 'sold out'}`,
    data: dish,
  });
});

// Admin: Delete signature dish
export const deleteSignatureDish = catchAsync(async (req, res, next) => {
  const dish = await SignatureDish.findById(req.params.id);
  if (!dish) {
    return next(new AppError('Signature dish not found', 404));
  }

  removeLocalDishFile(dish.imageUrl);
  await dish.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Signature dish deleted successfully',
  });
});
