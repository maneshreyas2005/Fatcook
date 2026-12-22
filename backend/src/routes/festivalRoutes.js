import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadFestivalImage, handleUploadError } from '../middleware/upload.js';
import {
  getActiveFestivals,
  getPublishedFestivals,
  getAdminFestivals,
  getAdminFestival,
  createFestival,
  updateFestival,
  toggleFestivalPublish,
  deleteFestival,
  bulkDeleteFestivals
} from '../controllers/index.js';

const router = Router();

// Public routes
router.get('/active', getActiveFestivals);
router.get('/published', getPublishedFestivals);

// Admin routes
router.use(protect);
router.use(authorize('admin', 'superadmin'));

// Get all festivals with pagination
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('isPublished').optional().isBoolean(),
  query('isActive').optional().isBoolean(),
  query('search').optional().trim()
], validate, getAdminFestivals);

// Get single festival
router.get('/:id', [
  param('id').isMongoId()
], validate, getAdminFestival);

// Create festival
router.post('/', 
  uploadFestivalImage,
  handleUploadError,
  [
    body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name is required (max 100 chars)'),
    body('description').trim().isLength({ min: 1, max: 1000 }).withMessage('Description is required (max 1000 chars)'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('endDate').isISO8601().withMessage('Valid end date is required'),
    body('badgeColor').optional().isIn(['fatcook-yellow', 'fatcook-magenta', 'warm-amber', 'deep-olive']),
    body('isPublished').optional().isBoolean(),
    body('priority').optional().isInt({ min: 0 })
  ],
  validate,
  createFestival
);

// Update festival
router.put('/:id', 
  uploadFestivalImage,
  handleUploadError,
  [
    param('id').isMongoId(),
    body('name').optional().trim().isLength({ min: 1, max: 100 }),
    body('description').optional().trim().isLength({ min: 1, max: 1000 }),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
    body('badgeColor').optional().isIn(['fatcook-yellow', 'fatcook-magenta', 'warm-amber', 'deep-olive']),
    body('isPublished').optional().isBoolean(),
    body('priority').optional().isInt({ min: 0 })
  ],
  validate,
  updateFestival
);

// Toggle publish
router.patch('/:id/toggle-publish', [
  param('id').isMongoId()
], validate, toggleFestivalPublish);

// Delete festival
router.delete('/:id', [
  param('id').isMongoId()
], validate, deleteFestival);

// Bulk delete
router.delete('/', [
  body('ids').isArray({ min: 1 }),
  body('ids.*').isMongoId()
], validate, bulkDeleteFestivals);

export default router;