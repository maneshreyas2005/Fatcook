import Festival from '../models/Festival.js';
import { catchAsync, AppError } from '../middleware/errorHandler.js';
import { getFileUrl, deleteFile, moveFile } from '../middleware/upload.js';
import fs from 'fs';
import path from 'path';

// Public: Get active festivals
export const getActiveFestivals = catchAsync(async (req, res, next) => {
  const now = new Date();
  
  const festivals = await Festival.find({
    isPublished: true,
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now }
  }).sort({ priority: -1, startDate: 1 });
  
  res.status(200).json({
    success: true,
    count: festivals.length,
    data: festivals
  });
});

// Public: Get all published festivals (including upcoming/ended)
export const getPublishedFestivals = catchAsync(async (req, res, next) => {
  const festivals = await Festival.find({
    isPublished: true,
    isActive: true
  }).sort({ priority: -1, startDate: -1 });
  
  res.status(200).json({
    success: true,
    count: festivals.length,
    data: festivals
  });
});

// Admin: Get all festivals with pagination
export const getAdminFestivals = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  
  const filter = {};
  if (req.query.isPublished) filter.isPublished = req.query.isPublished === 'true';
  if (req.query.isActive) filter.isActive = req.query.isActive === 'true';
  if (req.query.search) {
    filter.$text = { $search: req.query.search };
  }
  
  const [festivals, total] = await Promise.all([
    Festival.find(filter)
      .sort({ priority: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email'),
    Festival.countDocuments(filter)
  ]);
  
  res.status(200).json({
    success: true,
    count: festivals.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: festivals
  });
});

// Admin: Get single festival
export const getAdminFestival = catchAsync(async (req, res, next) => {
  const festival = await Festival.findById(req.params.id).populate('createdBy', 'name email');
  
  if (!festival) {
    return next(new AppError('Festival not found', 404));
  }
  
  res.status(200).json({
    success: true,
    data: festival
  });
});

// Admin: Create festival
export const createFestival = catchAsync(async (req, res, next) => {
  const { name, description, startDate, endDate, badgeColor, isPublished, priority } = req.body;
  
  // Handle image upload
  let imageUrl = '';
  if (req.file) {
    const filename = path.basename(req.file.path);
    moveFile(req.file.path, 'festivals', filename);
    imageUrl = getFileUrl(req, filename, 'festivals');
  }
  
  const festival = await Festival.create({
    name,
    description,
    startDate: new Date(startDate),
    endDate: new Date(endDate),
    badgeColor: badgeColor || 'fatcook-yellow',
    isPublished: isPublished === 'true' || isPublished === true,
    priority: priority || 0,
    imageUrl,
    createdBy: req.admin.id,
    publishedAt: isPublished === 'true' || isPublished === true ? new Date() : null
  });
  
  res.status(201).json({
    success: true,
    message: 'Festival created successfully',
    data: festival
  });
});

// Admin: Update festival
export const updateFestival = catchAsync(async (req, res, next) => {
  const festival = await Festival.findById(req.params.id);
  
  if (!festival) {
    return next(new AppError('Festival not found', 404));
  }
  
  const { name, description, startDate, endDate, badgeColor, isPublished, priority } = req.body;
  
  // Handle image upload
  if (req.file) {
    // Delete old image
    if (festival.imageUrl) {
      const oldFilename = path.basename(festival.imageUrl);
      deleteFile(path.join('./uploads/festivals', oldFilename));
    }
    
    const filename = path.basename(req.file.path);
    moveFile(req.file.path, 'festivals', filename);
    festival.imageUrl = getFileUrl(req, filename, 'festivals');
  }
  
  // Update fields
  if (name !== undefined) festival.name = name;
  if (description !== undefined) festival.description = description;
  if (startDate !== undefined) festival.startDate = new Date(startDate);
  if (endDate !== undefined) festival.endDate = new Date(endDate);
  if (badgeColor !== undefined) festival.badgeColor = badgeColor;
  if (priority !== undefined) festival.priority = priority;
  
  // Handle publish status change
  if (isPublished !== undefined) {
    const wasPublished = festival.isPublished;
    festival.isPublished = isPublished === 'true' || isPublished === true;
    if (!wasPublished && festival.isPublished) {
      festival.publishedAt = new Date();
    }
  }
  
  await festival.save();
  
  res.status(200).json({
    success: true,
    message: 'Festival updated successfully',
    data: festival
  });
});

// Admin: Toggle publish status
export const toggleFestivalPublish = catchAsync(async (req, res, next) => {
  const festival = await Festival.findById(req.params.id);
  
  if (!festival) {
    return next(new AppError('Festival not found', 404));
  }
  
  festival.isPublished = !festival.isPublished;
  if (festival.isPublished) {
    festival.publishedAt = new Date();
  }
  
  await festival.save();
  
  res.status(200).json({
    success: true,
    message: `Festival ${festival.isPublished ? 'published' : 'unpublished'} successfully`,
    data: { isPublished: festival.isPublished }
  });
});

// Admin: Delete festival
export const deleteFestival = catchAsync(async (req, res, next) => {
  const festival = await Festival.findById(req.params.id);
  
  if (!festival) {
    return next(new AppError('Festival not found', 404));
  }
  
  // Delete image
  if (festival.imageUrl) {
    const filename = path.basename(festival.imageUrl);
    deleteFile(path.join('./uploads/festivals', filename));
  }
  
  await festival.deleteOne();
  
  res.status(200).json({
    success: true,
    message: 'Festival deleted successfully'
  });
});

// Admin: Bulk delete
export const bulkDeleteFestivals = catchAsync(async (req, res, next) => {
  const { ids } = req.body;
  
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return next(new AppError('Festival IDs array required', 400));
  }
  
  const festivals = await Festival.find({ _id: { $in: ids } });
  
  // Delete images
  festivals.forEach(festival => {
    if (festival.imageUrl) {
      const filename = path.basename(festival.imageUrl);
      deleteFile(path.join('./uploads/festivals', filename));
    }
  });
  
  await Festival.deleteMany({ _id: { $in: ids } });
  
  res.status(200).json({
    success: true,
    message: `${festivals.length} festival(s) deleted successfully`
  });
});