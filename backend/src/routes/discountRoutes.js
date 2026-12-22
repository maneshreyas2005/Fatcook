import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  getActiveDiscounts,
  getPublishedDiscounts,
  validateDiscountCode,
  getAdminDiscounts,
  getAdminDiscount,
  createDiscount,
  updateDiscount,
  toggleDiscountPublish,
  deleteDiscount,
  bulkDeleteDiscounts
} from '../controllers/index.js';

const router = Router();

// Public routes
router.get('/active', getActiveDiscounts);
router.get('/published', getPublishedDiscounts);
router.get('/validate/:code', [
  param('code').trim().isLength({ min: 1, max: 20 }).withMessage('Code is required'),
  query('orderAmount').optional().isFloat({ min: 0 }),
  query('section').optional().trim()
], validate, validateDiscountCode);

// Admin routes
router.use(protect);
router.use(authorize('admin', 'superadmin'));

// Get all discounts with pagination
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('isPublished').optional().isBoolean(),
  query('isActive').optional().isBoolean(),
  query('search').optional().trim()
], validate, getAdminDiscounts);

// Get single discount
router.get('/:id', [
  param('id').isMongoId()
], validate, getAdminDiscount);

// Create discount
router.post('/', [
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name is required (max 100 chars)'),
  body('description').trim().isLength({ min: 1, max: 1000 }).withMessage('Description is required (max 1000 chars)'),
  body('code').trim().isLength({ min: 1, max: 20 }).matches(/^[A-Z0-9]+$/).withMessage('Code must be uppercase alphanumeric'),
  body('discountType').isIn(['percentage', 'flat']).withMessage('Discount type must be percentage or flat'),
  body('discountValue').isFloat({ min: 1, max: 100 }).withMessage('Discount value must be between 1 and 100'),
  body('minOrderAmount').optional().isFloat({ min: 0 }),
  body('maxDiscountAmount').optional().isFloat({ min: 0 }),
  body('validFrom').isISO8601().withMessage('Valid from date is required'),
  body('validUntil').isISO8601().withMessage('Valid until date is required'),
  body('applicableSections').optional().isArray(),
  body('applicableSections.*').optional().isIn(['hero', 'brand', 'signature', 'cuisines', 'gallery', 'story', 'visit', 'all']),
  body('isPublished').optional().isBoolean()
], validate, createDiscount);

// Update discount
router.put('/:id', [
  param('id').isMongoId(),
  body('name').optional().trim().isLength({ min: 1, max: 100 }),
  body('description').optional().trim().isLength({ min: 1, max: 1000 }),
  body('code').optional().trim().isLength({ min: 1, max: 20 }).matches(/^[A-Z0-9]+$/),
  body('discountType').optional().isIn(['percentage', 'flat']),
  body('discountValue').optional().isFloat({ min: 1, max: 100 }),
  body('minOrderAmount').optional().isFloat({ min: 0 }),
  body('maxDiscountAmount').optional().isFloat({ min: 0 }),
  body('validFrom').optional().isISO8601(),
  body('validUntil').optional().isISO8601(),
  body('applicableSections').optional().isArray(),
  body('applicableSections.*').optional().isIn(['hero', 'brand', 'signature', 'cuisines', 'gallery', 'story', 'visit', 'all']),
  body('isPublished').optional().isBoolean(),
  body('isActive').optional().isBoolean()
], validate, updateDiscount);

// Toggle publish
router.patch('/:id/toggle-publish', [
  param('id').isMongoId()
], validate, toggleDiscountPublish);

// Delete discount
router.delete('/:id', [
  param('id').isMongoId()
], validate, deleteDiscount);

// Bulk delete
router.delete('/', [
  body('ids').isArray({ min: 1 }),
  body('ids.*').isMongoId()
], validate, bulkDeleteDiscounts);

export default router;