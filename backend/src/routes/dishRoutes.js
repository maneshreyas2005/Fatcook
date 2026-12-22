import { Router } from 'express';
import { body, param } from 'express-validator';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadMenuDishImage, handleUploadError } from '../middleware/upload.js';
import {
  getPublicDishes,
  getAdminDishes,
  createDish,
  updateDish,
  reorderDishes,
  toggleMenuDishAvailability,
  deleteDish,
} from '../controllers/index.js';

const router = Router();

router.get('/public', getPublicDishes);

router.use(protect);
router.use(authorize('admin', 'superadmin'));

router.patch(
  '/reorder',
  [
    body('orderedIds').isArray({ min: 1 }),
    body('orderedIds.*').isMongoId(),
  ],
  validate,
  reorderDishes
);

router.get('/', getAdminDishes);

router.post(
  '/',
  uploadMenuDishImage,
  handleUploadError,
  [
    body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Dish name is required'),
    body('description').trim().isLength({ min: 1, max: 500 }).withMessage('Description is required'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
    body('discountedPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }),
    body('category').trim().isLength({ min: 1 }).withMessage('Category is required'),
    body('imageUrl').optional({ values: 'falsy' }).trim().isURL({ protocols: ['http', 'https'], require_protocol: true }),
  ],
  validate,
  createDish
);

router.put(
  '/:id',
  uploadMenuDishImage,
  handleUploadError,
  [
    param('id').isMongoId(),
    body('name').optional().trim().isLength({ min: 1, max: 100 }),
    body('description').optional().trim().isLength({ min: 1, max: 500 }),
    body('price').optional().isFloat({ min: 0 }),
    body('discountedPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }),
    body('category').optional().trim().isLength({ min: 1 }),
    body('imageUrl').optional({ values: 'falsy' }).trim().isURL({ protocols: ['http', 'https'], require_protocol: true }),
  ],
  validate,
  updateDish
);

router.patch('/:id/toggle-availability', [param('id').isMongoId()], validate, toggleMenuDishAvailability);
router.delete('/:id', [param('id').isMongoId()], validate, deleteDish);

export default router;
