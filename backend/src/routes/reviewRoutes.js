import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadReviewImages, handleUploadError } from '../middleware/upload.js';
import {
  getPublishedReviews,
  getReviewStats,
  submitReview,
  getAdminReviews,
  getAdminReview,
  updateReview,
  toggleReviewPublish,
  toggleReviewFeatured,
  addAdminResponse,
  deleteReview,
  bulkDeleteReviews
} from '../controllers/index.js';

const router = Router();

// Public routes
router.get('/published', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('rating').optional().isInt({ min: 1, max: 5 }),
  query('featured').optional().isBoolean(),
  query('search').optional().trim(),
  query('sort').optional().isIn(['newest', 'oldest'])
], validate, getPublishedReviews);

router.get('/stats', getReviewStats);

// Submit review (public)
router.post('/', 
  uploadReviewImages,
  handleUploadError,
  [
    body('customerName').trim().isLength({ min: 1, max: 50 }).withMessage('Name is required (max 50 chars)'),
    body('customerEmail').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('customerPhone').optional().trim(),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('title').optional().trim().isLength({ max: 100 }),
    body('comment').trim().isLength({ min: 1, max: 2000 }).withMessage('Comment is required (max 2000 chars)'),
    body('tags').optional().isArray(),
    body('tags.*').optional().trim().isLength({ max: 30 }),
    body('visitDate').optional().isISO8601()
  ],
  validate,
  submitReview
);

// Admin routes
router.use(protect);
router.use(authorize('admin', 'superadmin'));

// Get all reviews with pagination
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('isPublished').optional().isBoolean(),
  query('isVerified').optional().isBoolean(),
  query('isFeatured').optional().isBoolean(),
  query('rating').optional().isInt({ min: 1, max: 5 }),
  query('search').optional().trim()
], validate, getAdminReviews);

// Get single review
router.get('/:id', [
  param('id').isMongoId()
], validate, getAdminReview);

// Update review
router.put('/:id', [
  param('id').isMongoId(),
  body('customerName').optional().trim().isLength({ min: 1, max: 50 }),
  body('customerEmail').optional().isEmail().normalizeEmail(),
  body('customerPhone').optional().trim(),
  body('rating').optional().isInt({ min: 1, max: 5 }),
  body('title').optional().trim().isLength({ max: 100 }),
  body('comment').optional().trim().isLength({ max: 2000 }),
  body('tags').optional().isArray(),
  body('tags.*').optional().trim().isLength({ max: 30 }),
  body('visitDate').optional().isISO8601(),
  body('isVerified').optional().isBoolean(),
  body('isPublished').optional().isBoolean(),
  body('isFeatured').optional().isBoolean()
], validate, updateReview);

// Toggle publish
router.patch('/:id/toggle-publish', [
  param('id').isMongoId()
], validate, toggleReviewPublish);

// Toggle featured
router.patch('/:id/toggle-featured', [
  param('id').isMongoId()
], validate, toggleReviewFeatured);

// Add admin response
router.post('/:id/response', [
  param('id').isMongoId(),
  body('text').trim().isLength({ min: 1, max: 1000 }).withMessage('Response text is required')
], validate, addAdminResponse);

// Delete review
router.delete('/:id', [
  param('id').isMongoId()
], validate, deleteReview);

// Bulk delete
router.delete('/', [
  body('ids').isArray({ min: 1 }),
  body('ids.*').isMongoId()
], validate, bulkDeleteReviews);

export default router;