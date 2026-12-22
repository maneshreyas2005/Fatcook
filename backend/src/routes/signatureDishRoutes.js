import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadDishImage, handleUploadError } from '../middleware/upload.js';
import {
  getPublicSignatureDishes,
  getAdminSignatureDishes,
  getAdminSignatureDish,
  createSignatureDish,
  updateSignatureDish,
  reorderSignatureDishes,
  toggleDishPublished,
  toggleDishAvailability,
  deleteSignatureDish,
} from '../controllers/index.js';

const router = Router();

const ALLOWED_ASPECTS = ['aspect-[4/5]', 'aspect-[4/3]', 'aspect-square', 'aspect-[3/4]'];

// Public routes
router.get('/public', getPublicSignatureDishes);

// Admin routes
router.use(protect);
router.use(authorize('admin', 'superadmin'));

// Reorder must come before /:id
router.patch(
  '/reorder',
  [
    body('orderedIds').isArray({ min: 1 }).withMessage('orderedIds must be a non-empty array'),
    body('orderedIds.*').isMongoId().withMessage('Each ID must be a valid Mongo ID'),
  ],
  validate,
  reorderSignatureDishes
);

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('isPublished').optional().isIn(['true', 'false']),
    query('isAvailable').optional().isIn(['true', 'false']),
    query('search').optional().trim(),
    query('tag').optional().trim(),
  ],
  validate,
  getAdminSignatureDishes
);

router.get('/:id', [param('id').isMongoId()], validate, getAdminSignatureDish);

router.post(
  '/',
  uploadDishImage,
  handleUploadError,
  [
    body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name is required (max 100 chars)'),
    body('description').trim().isLength({ min: 1, max: 600 }).withMessage('Description is required (max 600 chars)'),
    body('imageUrl').optional({ values: 'falsy' }).trim().isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Image URL must be a valid http(s) URL'),
    body('price').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('Price must be 0 or greater'),
    body('aspectClass').optional().isIn(ALLOWED_ASPECTS).withMessage('Invalid aspect ratio option'),
    body('order').optional({ values: 'falsy' }).isInt({ min: 0 }),
  ],
  validate,
  createSignatureDish
);

router.put(
  '/:id',
  uploadDishImage,
  handleUploadError,
  [
    param('id').isMongoId(),
    body('name').optional().trim().isLength({ min: 1, max: 100 }),
    body('description').optional().trim().isLength({ min: 1, max: 600 }),
    body('imageUrl').optional({ values: 'falsy' }).trim().isURL({ protocols: ['http', 'https'], require_protocol: true }),
    body('price').optional({ values: 'falsy' }).isFloat({ min: 0 }),
    body('aspectClass').optional().isIn(ALLOWED_ASPECTS),
    body('order').optional({ values: 'falsy' }).isInt({ min: 0 }),
  ],
  validate,
  updateSignatureDish
);

router.patch('/:id/toggle-publish', [param('id').isMongoId()], validate, toggleDishPublished);
router.patch('/:id/toggle-availability', [param('id').isMongoId()], validate, toggleDishAvailability);
router.delete('/:id', [param('id').isMongoId()], validate, deleteSignatureDish);

export default router;
