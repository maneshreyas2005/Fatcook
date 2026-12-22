import { Router } from 'express';
import { body, param } from 'express-validator';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  getPublicSectionLayout,
  getAdminSectionLayout,
  reorderSectionLayout,
  toggleSectionEnabled,
} from '../controllers/index.js';

const router = Router();

router.get('/public', getPublicSectionLayout);

router.use(protect);
router.use(authorize('admin', 'superadmin'));

router.get('/', getAdminSectionLayout);

router.patch(
  '/reorder',
  [body('orderedKeys').isArray({ min: 1 })],
  validate,
  reorderSectionLayout
);

router.patch(
  '/:key/toggle',
  [param('key').trim().isLength({ min: 1 })],
  validate,
  toggleSectionEnabled
);

export default router;
