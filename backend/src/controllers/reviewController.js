import Review from '../models/Review.js';
import { catchAsync, AppError } from '../middleware/errorHandler.js';
import { getFileUrl, deleteFile, moveFile } from '../middleware/upload.js';
import fs from 'fs';
import path from 'path';

// Public: Get published reviews
export const getPublishedReviews = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  
  const filter = { isPublished: true, isVerified: true };
  
  if (req.query.rating) {
    filter.rating = parseInt(req.query.rating);
  }
  if (req.query.featured === 'true') {
    filter.isFeatured = true;
  }
  if (req.query.search) {
    filter.$text = { $search: req.query.search };
  }
  
  const sort = req.query.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
  
  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select('-customerEmail -customerPhone -adminResponse'),
    Review.countDocuments(filter)
  ]);
  
  res.status(200).json({
    success: true,
    count: reviews.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: reviews
  });
});

// Public: Get review stats
export const getReviewStats = catchAsync(async (req, res, next) => {
  const stats = await Review.aggregate([
    { $match: { isPublished: true, isVerified: true } },
    {
      $group: {
        _id: null,
        totalReviews: { $sum: 1 },
        averageRating: { $avg: '$rating' },
        ratingDistribution: {
          $push: '$rating'
        }
      }
    }
  ]);
  
  const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  if (stats.length > 0) {
    stats[0].ratingDistribution.forEach(r => {
      ratingCounts[r] = (ratingCounts[r] || 0) + 1;
    });
  }
  
  res.status(200).json({
    success: true,
    data: {
      totalReviews: stats.length > 0 ? stats[0].totalReviews : 0,
      averageRating: stats.length > 0 ? Math.round(stats[0].averageRating * 10) / 10 : 0,
      ratingCounts
    }
  });
});

// Public: Submit review
export const submitReview = catchAsync(async (req, res, next) => {
  const { 
    customerName, customerEmail, customerPhone, 
    rating, title, comment, tags, visitDate 
  } = req.body;
  
  // Handle image uploads
  const images = [];
  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const filename = path.basename(file.path);
      moveFile(file.path, 'reviews', filename);
      images.push({
        url: getFileUrl(req, filename, 'reviews'),
        caption: file.originalname
      });
    }
  }
  
  const review = await Review.create({
    customerName,
    customerEmail,
    customerPhone,
    rating: parseInt(rating),
    title,
    comment,
    tags: tags ? JSON.parse(tags) : [],
    visitDate: visitDate ? new Date(visitDate) : undefined,
    images,
    isPublished: false, // Requires admin approval
    isVerified: false
  });
  
  res.status(201).json({
    success: true,
    message: 'Review submitted successfully. It will be published after verification.',
    data: review
  });
});

// Admin: Get all reviews with pagination
export const getAdminReviews = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  
  const filter = {};
  if (req.query.isPublished) filter.isPublished = req.query.isPublished === 'true';
  if (req.query.isVerified) filter.isVerified = req.query.isVerified === 'true';
  if (req.query.isFeatured) filter.isFeatured = req.query.isFeatured === 'true';
  if (req.query.rating) filter.rating = parseInt(req.query.rating);
  if (req.query.search) {
    filter.$text = { $search: req.query.search };
  }
  
  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('adminResponse.respondedBy', 'name email'),
    Review.countDocuments(filter)
  ]);
  
  res.status(200).json({
    success: true,
    count: reviews.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: reviews
  });
});

// Admin: Get single review
export const getAdminReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id).populate('adminResponse.respondedBy', 'name email');
  
  if (!review) {
    return next(new AppError('Review not found', 404));
  }
  
  res.status(200).json({
    success: true,
    data: review
  });
});

// Admin: Update review
export const updateReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  
  if (!review) {
    return next(new AppError('Review not found', 404));
  }
  
  const { 
    customerName, customerEmail, customerPhone, 
    rating, title, comment, tags, visitDate,
    isVerified, isPublished, isFeatured 
  } = req.body;
  
  if (customerName !== undefined) review.customerName = customerName;
  if (customerEmail !== undefined) review.customerEmail = customerEmail;
  if (customerPhone !== undefined) review.customerPhone = customerPhone;
  if (rating !== undefined) review.rating = parseInt(rating);
  if (title !== undefined) review.title = title;
  if (comment !== undefined) review.comment = comment;
  if (tags !== undefined) review.tags = JSON.parse(tags);
  if (visitDate !== undefined) review.visitDate = visitDate ? new Date(visitDate) : undefined;
  if (isVerified !== undefined) review.isVerified = isVerified === 'true' || isVerified === true;
  if (isPublished !== undefined) review.isPublished = isPublished === 'true' || isPublished === true;
  if (isFeatured !== undefined) review.isFeatured = isFeatured === 'true' || isFeatured === true;
  
  await review.save();
  
  res.status(200).json({
    success: true,
    message: 'Review updated successfully',
    data: review
  });
});

// Admin: Toggle publish status
export const toggleReviewPublish = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  
  if (!review) {
    return next(new AppError('Review not found', 404));
  }
  
  review.isPublished = !review.isPublished;
  await review.save();
  
  res.status(200).json({
    success: true,
    message: `Review ${review.isPublished ? 'published' : 'unpublished'} successfully`,
    data: { isPublished: review.isPublished }
  });
});

// Admin: Toggle featured status
export const toggleReviewFeatured = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  
  if (!review) {
    return next(new AppError('Review not found', 404));
  }
  
  review.isFeatured = !review.isFeatured;
  await review.save();
  
  res.status(200).json({
    success: true,
    message: `Review ${review.isFeatured ? 'featured' : 'unfeatured'} successfully`,
    data: { isFeatured: review.isFeatured }
  });
});

// Admin: Add admin response
export const addAdminResponse = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  
  if (!review) {
    return next(new AppError('Review not found', 404));
  }
  
  const { text } = req.body;
  
  if (!text || text.trim() === '') {
    return next(new AppError('Response text is required', 400));
  }
  
  review.adminResponse = {
    text: text.trim(),
    respondedBy: req.admin.id,
    respondedAt: new Date()
  };
  
  await review.save();
  
  res.status(200).json({
    success: true,
    message: 'Response added successfully',
    data: review.adminResponse
  });
});

// Admin: Delete review
export const deleteReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  
  if (!review) {
    return next(new AppError('Review not found', 404));
  }
  
  // Delete images
  if (review.images && review.images.length > 0) {
    review.images.forEach(img => {
      const filename = path.basename(img.url);
      deleteFile(path.join('./uploads/reviews', filename));
    });
  }
  
  await review.deleteOne();
  
  res.status(200).json({
    success: true,
    message: 'Review deleted successfully'
  });
});

// Admin: Bulk delete
export const bulkDeleteReviews = catchAsync(async (req, res, next) => {
  const { ids } = req.body;
  
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return next(new AppError('Review IDs array required', 400));
  }
  
  const reviews = await Review.find({ _id: { $in: ids } });
  
  // Delete images
  reviews.forEach(review => {
    if (review.images && review.images.length > 0) {
      review.images.forEach(img => {
        const filename = path.basename(img.url);
        deleteFile(path.join('./uploads/reviews', filename));
      });
    }
  });
  
  await Review.deleteMany({ _id: { $in: ids } });
  
  res.status(200).json({
    success: true,
    message: `${reviews.length} review(s) deleted successfully`
  });
});