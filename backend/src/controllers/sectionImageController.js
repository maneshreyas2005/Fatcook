import SectionImage from '../models/SectionImage.js';
import { catchAsync, AppError } from '../middleware/errorHandler.js';
import { getFileUrl, deleteFile, moveFile } from '../middleware/upload.js';
import fs from 'fs';
import path from 'path';

// Get all images for a section (public)
export const getSectionImages = catchAsync(async (req, res, next) => {
  const { sectionId } = req.params;
  
  const images = await SectionImage.find({ 
    sectionId, 
    isActive: true 
  }).sort({ order: 1, createdAt: 1 });
  
  res.status(200).json({
    success: true,
    count: images.length,
    data: images
  });
});

// Get all sections with images (public)
export const getAllSectionsImages = catchAsync(async (req, res, next) => {
  const sections = ['hero', 'brand', 'signature', 'cuisines', 'gallery', 'story', 'visit'];
  
  const result = {};
  for (const sectionId of sections) {
    const images = await SectionImage.find({ 
      sectionId, 
      isActive: true 
    }).sort({ order: 1, createdAt: 1 });
    result[sectionId] = images;
  }
  
  res.status(200).json({
    success: true,
    data: result
  });
});

// Admin: Get all images with pagination
export const getAdminSectionImages = catchAsync(async (req, res, next) => {
  const { sectionId } = req.query;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  
  const query = sectionId ? { sectionId } : {};
  
  const [images, total] = await Promise.all([
    SectionImage.find(query)
      .sort({ sectionId: 1, order: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('uploadedBy', 'name email'),
    SectionImage.countDocuments(query)
  ]);
  
  res.status(200).json({
    success: true,
    count: images.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: images
  });
});

// Admin: Upload images to section
export const uploadSectionImages = catchAsync(async (req, res, next) => {
  const { sectionId } = req.body;
  
  if (!sectionId) {
    return next(new AppError('Section ID is required', 400));
  }
  
  const validSections = ['hero', 'brand', 'signature', 'cuisines', 'gallery', 'story', 'visit'];
  if (!validSections.includes(sectionId)) {
    return next(new AppError('Invalid section ID', 400));
  }
  
  if (!req.files || req.files.length === 0) {
    return next(new AppError('No images uploaded', 400));
  }
  
  // Get max order for this section
  const maxOrderDoc = await SectionImage.findOne({ sectionId })
    .sort({ order: -1 })
    .select('order');
  let maxOrder = maxOrderDoc ? maxOrderDoc.order : 0;
  
  const uploadedImages = [];
  
  for (const file of req.files) {
    maxOrder++;
    
    // Move file from temp to sections folder
    const filename = path.basename(file.path);
    const targetPath = moveFile(file.path, 'sections', filename);
    const imageUrl = getFileUrl(req, filename, 'sections');
    
    const image = await SectionImage.create({
      sectionId,
      imageUrl,
      altText: file.originalname,
      order: maxOrder,
      uploadedBy: req.admin.id,
      metadata: {
        width: 0, // Would need image processing library
        height: 0,
        size: file.size,
        mimeType: file.mimetype
      }
    });
    
    uploadedImages.push(image);
  }
  
  res.status(201).json({
    success: true,
    message: `${uploadedImages.length} image(s) uploaded successfully`,
    data: uploadedImages
  });
});

// Admin: Add image by external URL (e.g., Hero slider URL)
export const addSectionImageByUrl = catchAsync(async (req, res, next) => {
  const { sectionId, imageUrl, altText, caption, category, size } = req.body;

  if (!imageUrl || !imageUrl.trim()) {
    return next(new AppError('Image URL is required', 400));
  }

  const lastImage = await SectionImage.findOne({ sectionId })
    .sort({ order: -1 })
    .select('order');

  const image = await SectionImage.create({
    sectionId,
    imageUrl: imageUrl.trim(),
    altText: (altText || '').trim(),
    caption: (caption || '').trim(),
    category: category || 'General',
    size: size || 'medium',
    order: lastImage ? lastImage.order + 1 : 0,
    isActive: true,
    uploadedBy: req.admin.id,
  });

  res.status(201).json({
    success: true,
    message: 'Image URL added successfully',
    data: image,
  });
});

// Admin: Update image
export const updateSectionImage = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { altText, caption, category, size, order, isActive } = req.body;
  
  const image = await SectionImage.findById(id);
  
  if (!image) {
    return next(new AppError('Image not found', 404));
  }
  
  if (altText !== undefined) image.altText = altText;
  if (caption !== undefined) image.caption = caption;
  if (category !== undefined) image.category = category;
  if (size !== undefined) image.size = size;
  if (order !== undefined) image.order = order;
  if (isActive !== undefined) image.isActive = isActive;
  
  await image.save();
  
  res.status(200).json({
    success: true,
    message: 'Image updated successfully',
    data: image
  });
});

// Admin: Reorder images
export const reorderSectionImages = catchAsync(async (req, res, next) => {
  const { sectionId, imageOrders } = req.body;
  
  if (!sectionId || !imageOrders || !Array.isArray(imageOrders)) {
    return next(new AppError('Section ID and image orders array required', 400));
  }
  
  const bulkOps = imageOrders.map(({ id, order }) => ({
    updateOne: {
      filter: { _id: id, sectionId },
      update: { order }
    }
  }));
  
  await SectionImage.bulkWrite(bulkOps);
  
  res.status(200).json({
    success: true,
    message: 'Images reordered successfully'
  });
});

// Admin: Delete image
export const deleteSectionImage = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  
  const image = await SectionImage.findById(id);
  
  if (!image) {
    return next(new AppError('Image not found', 404));
  }
  
  // Delete physical file
  const filename = path.basename(image.imageUrl);
  const filePath = path.join('./uploads/sections', filename);
  deleteFile(filePath);
  
  await image.deleteOne();
  
  res.status(200).json({
    success: true,
    message: 'Image deleted successfully'
  });
});

// Admin: Bulk delete
export const bulkDeleteSectionImages = catchAsync(async (req, res, next) => {
  const { ids } = req.body;
  
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return next(new AppError('Image IDs array required', 400));
  }
  
  const images = await SectionImage.find({ _id: { $in: ids } });
  
  // Delete physical files
  images.forEach(image => {
    const filename = path.basename(image.imageUrl);
    const filePath = path.join('./uploads/sections', filename);
    deleteFile(filePath);
  });
  
  await SectionImage.deleteMany({ _id: { $in: ids } });
  
  res.status(200).json({
    success: true,
    message: `${images.length} image(s) deleted successfully`
  });
});