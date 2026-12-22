import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as uploadMiddleware from '../middleware/upload.js';
import {
  getSectionImages,
  getAllSectionsImages,
  getAdminSectionImages,
  uploadSectionImages,
  addSectionImageByUrl,
  updateSectionImage,
  reorderSectionImages,
  deleteSectionImage,
  bulkDeleteSectionImages
} from '../controllers/index.js';

const router = Router();

const ALLOWED_SECTIONS = ['hero', 'brand', 'signature', 'cuisines', 'gallery', 'story', 'visit'];

// Public routes
router.get('/sections/:sectionId', [
  param('sectionId').isIn(ALLOWED_SECTIONS)
], validate, getSectionImages);

router.get('/sections', getAllSectionsImages);

// Admin routes
router.use(protect);
router.use(authorize('admin', 'superadmin'));

// Get all images with pagination
router.get('/admin/sections', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('sectionId').optional().isIn(ALLOWED_SECTIONS)
], validate, getAdminSectionImages);

// Upload images
router.post('/admin/sections/upload',
  uploadMiddleware.uploadSectionImages,
  uploadMiddleware.handleUploadError,
  [
    body('sectionId').isIn(ALLOWED_SECTIONS)
  ],
  validate,
  uploadSectionImages
);

// Add image by URL
router.post('/admin/sections/url', [
  body('sectionId').isIn(ALLOWED_SECTIONS),
  body('imageUrl').trim().isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Valid image URL is required'),
  body('altText').optional().trim().isLength({ max: 200 }),
  body('caption').optional().trim().isLength({ max: 500 }),
  body('category').optional().isIn(['Interior', 'Food', 'Atmosphere', 'General']),
  body('size').optional().isIn(['small', 'medium', 'large'])
], validate, addSectionImageByUrl);

// Reorder images (must be before /:id)
router.put('/admin/sections/reorder', [
  body('sectionId').isIn(ALLOWED_SECTIONS),
  body('imageOrders').isArray({ min: 1 }),
  body('imageOrders.*.id').isMongoId(),
  body('imageOrders.*.order').isInt({ min: 0 })
], validate, reorderSectionImages);

// Bulk delete (must be before /:id)
router.delete('/admin/sections/bulk', [
  body('ids').isArray({ min: 1 }),
  body('ids.*').isMongoId()
], validate, bulkDeleteSectionImages);

// Update image
router.put('/admin/sections/:id', [
  param('id').isMongoId(),
  body('altText').optional().trim().isLength({ max: 200 }),
  body('caption').optional().trim().isLength({ max: 500 }),
  body('category').optional().isIn(['Interior', 'Food', 'Atmosphere', 'General']),
  body('size').optional().isIn(['small', 'medium', 'large']),
  body('order').optional().isInt({ min: 0 }),
  body('isActive').optional().isBoolean()
], validate, updateSectionImage);

// Delete image
router.delete('/admin/sections/:id', [
  param('id').isMongoId()
], validate, deleteSectionImage);

export default router;