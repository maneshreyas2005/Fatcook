import { Router } from 'express';
import { body, param } from 'express-validator';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadCuisineImage, handleUploadError } from '../middleware/upload.js';
import {
  getPublicCuisines,
  getAdminCuisines,
  createCuisine,
  updateCuisine,
  reorderCuisines,
  toggleCuisinePublished,
  deleteCuisine,
} from '../controllers/index.js';

const router = Router();

router.get('/public', getPublicCuisines);

router.use(protect);
router.use(authorize('admin', 'superadmin'));

router.patch(
  '/reorder',
  [
    body('orderedIds').isArray({ min: 1 }),
    body('orderedIds.*').isMongoId(),
  ],
  validate,
  reorderCuisines
);

router.get('/', getAdminCuisines);

router.post(
  '/',
  uploadCuisineImage,
  handleUploadError,
  [
    body('name').trim().isLength({ min: 1, max: 80 }).withMessage('Name is required'),
    body('description').trim().isLength({ min: 1, max: 400 }).withMessage('Description is required'),
    body('imageUrl').optional({ values: 'falsy' }).trim().isURL({ protocols: ['http', 'https'], require_protocol: true }),
    body('accentColor').optional().isIn(['fatcook-yellow', 'fatcook-magenta', 'warm-amber', 'deep-olive']),
  ],
  validate,
  createCuisine
);

router.put(
  '/:id',
  uploadCuisineImage,
  handleUploadError,
  [
    param('id').isMongoId(),
    body('name').optional().trim().isLength({ min: 1, max: 80 }),
    body('description').optional().trim().isLength({ min: 1, max: 400 }),
    body('imageUrl').optional({ values: 'falsy' }).trim().isURL({ protocols: ['http', 'https'], require_protocol: true }),
    body('accentColor').optional().isIn(['fatcook-yellow', 'fatcook-magenta', 'warm-amber', 'deep-olive']),
  ],
  validate,
  updateCuisine
);

router.patch('/:id/toggle-publish', [param('id').isMongoId()], validate, toggleCuisinePublished);
router.delete('/:id', [param('id').isMongoId()], validate, deleteCuisine);

export default router;
