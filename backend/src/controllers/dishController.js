import path from 'path';
import Dish from '../models/Dish.js';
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
  if (Array.isArray(raw)) return raw.map((x) => String(x).trim().toLowerCase()).filter(Boolean);
  if (typeof raw === 'string') {
    const t = raw.trim();
    if (!t) return [];
    if (t.startsWith('[')) {
      try {
        const parsed = JSON.parse(t);
        if (Array.isArray(parsed)) return parsed.map((x) => String(x).trim().toLowerCase()).filter(Boolean);
      } catch {
        // Fall through
      }
    }
    return t.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  }
  return [];
};

const removeLocalMenuFile = (imageUrl) => {
  if (!imageUrl || !imageUrl.includes('/uploads/menu/')) return;
  const filename = path.basename(imageUrl.split('?')[0]);
  if (!filename) return;
  try {
    deleteFile(path.join('./uploads/menu', filename));
  } catch {
    // Non-fatal
  }
};

export const getPublicDishes = catchAsync(async (req, res) => {
  const query = { isAvailable: true };
  if (req.query.category && req.query.category !== 'all') {
    query.category = req.query.category;
  }
  if (req.query.vegetarian === 'true') {
    query.isVegetarian = true;
  }
  if (req.query.jain === 'true') {
    query.isJain = true;
  }

  const dishes = await Dish.find(query).sort({ sortOrder: 1, createdAt: 1 });
  res.status(200).json({
    success: true,
    count: dishes.length,
    data: dishes,
  });
});

export const getAdminDishes = catchAsync(async (req, res) => {
  const query = {};
  if (req.query.category && req.query.category !== 'all') {
    query.category = req.query.category;
  }
  if (req.query.isAvailable === 'true' || req.query.isAvailable === 'false') {
    query.isAvailable = req.query.isAvailable === 'true';
  }
  if (req.query.search && req.query.search.trim()) {
    const regex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { description: regex }, { category: regex }];
  }

  const dishes = await Dish.find(query).sort({ sortOrder: 1, createdAt: 1 });
  res.status(200).json({
    success: true,
    count: dishes.length,
    data: dishes,
  });
});

export const createDish = catchAsync(async (req, res) => {
  const imageUrl = req.file
    ? getFileUrl(req, req.file.filename, 'menu')
    : (req.body.imageUrl || '').trim();

  const last = await Dish.findOne().sort({ sortOrder: -1 }).select('sortOrder');
  const sortOrder = req.body.sortOrder !== undefined && req.body.sortOrder !== ''
    ? parseInt(req.body.sortOrder, 10) || 0
    : last ? last.sortOrder + 1 : 0;

  const discountedRaw = req.body.discountedPrice;
  const discountedPrice =
    discountedRaw !== undefined && discountedRaw !== '' && discountedRaw !== null
      ? Number(discountedRaw)
      : null;

  const dish = await Dish.create({
    name: req.body.name.trim(),
    description: req.body.description.trim(),
    price: Number(req.body.price),
    discountedPrice,
    category: req.body.category.trim(),
    cuisineType: req.body.cuisineType || 'north-indian',
    tags: parseList(req.body.tags),
    allergens: parseList(req.body.allergens),
    isVegetarian: parseBoolean(req.body.isVegetarian, true),
    isJain: parseBoolean(req.body.isJain, false),
    isAvailable: parseBoolean(req.body.isAvailable, true),
    preparationTime: (req.body.preparationTime || '').trim() || '15-20 minutes',
    imageUrl,
    sortOrder,
  });

  res.status(201).json({
    success: true,
    message: 'Menu dish created successfully',
    data: dish,
  });
});

export const updateDish = catchAsync(async (req, res, next) => {
  const dish = await Dish.findById(req.params.id);
  if (!dish) {
    if (req.file) removeLocalMenuFile(`/uploads/menu/${req.file.filename}`);
    return next(new AppError('Dish not found', 404));
  }

  if (req.file) {
    removeLocalMenuFile(dish.imageUrl);
    dish.imageUrl = getFileUrl(req, req.file.filename, 'menu');
  } else if (typeof req.body.imageUrl === 'string') {
    const nextUrl = req.body.imageUrl.trim();
    if (nextUrl !== dish.imageUrl) {
      removeLocalMenuFile(dish.imageUrl);
      dish.imageUrl = nextUrl;
    }
  }

  if (typeof req.body.name === 'string') dish.name = req.body.name.trim();
  if (typeof req.body.description === 'string') dish.description = req.body.description.trim();
  if (req.body.price !== undefined && req.body.price !== '') dish.price = Number(req.body.price);
  if (req.body.discountedPrice !== undefined) {
    dish.discountedPrice =
      req.body.discountedPrice === '' || req.body.discountedPrice === null
        ? null
        : Number(req.body.discountedPrice);
  }
  if (typeof req.body.category === 'string') dish.category = req.body.category.trim();
  if (req.body.cuisineType) dish.cuisineType = req.body.cuisineType;
  if (req.body.tags !== undefined) dish.tags = parseList(req.body.tags);
  if (req.body.allergens !== undefined) dish.allergens = parseList(req.body.allergens);
  if (req.body.isVegetarian !== undefined) dish.isVegetarian = parseBoolean(req.body.isVegetarian, dish.isVegetarian);
  if (req.body.isJain !== undefined) dish.isJain = parseBoolean(req.body.isJain, dish.isJain);
  if (req.body.isAvailable !== undefined) dish.isAvailable = parseBoolean(req.body.isAvailable, dish.isAvailable);
  if (typeof req.body.preparationTime === 'string') dish.preparationTime = req.body.preparationTime.trim();

  await dish.save();

  res.status(200).json({
    success: true,
    message: 'Menu dish updated successfully',
    data: dish,
  });
});

export const reorderDishes = catchAsync(async (req, res) => {
  const { orderedIds } = req.body;
  const ops = orderedIds.map((id, index) => ({
    updateOne: { filter: { _id: id }, update: { $set: { sortOrder: index } } },
  }));
  if (ops.length > 0) await Dish.bulkWrite(ops);
  const dishes = await Dish.find().sort({ sortOrder: 1, createdAt: 1 });
  res.status(200).json({ success: true, data: dishes });
});

export const toggleMenuDishAvailability = catchAsync(async (req, res, next) => {
  const dish = await Dish.findById(req.params.id);
  if (!dish) return next(new AppError('Dish not found', 404));
  dish.isAvailable = !dish.isAvailable;
  await dish.save();
  res.status(200).json({
    success: true,
    message: `Dish marked ${dish.isAvailable ? 'available' : 'unavailable'}`,
    data: dish,
  });
});

export const deleteDish = catchAsync(async (req, res, next) => {
  const dish = await Dish.findById(req.params.id);
  if (!dish) return next(new AppError('Dish not found', 404));
  removeLocalMenuFile(dish.imageUrl);
  await dish.deleteOne();
  res.status(200).json({ success: true, message: 'Menu dish deleted successfully' });
});
