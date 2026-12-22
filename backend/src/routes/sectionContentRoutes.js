import { Router } from 'express';
import { param } from 'express-validator';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as uploadMiddleware from '../middleware/upload.js';
import { getSectionContent, updateSectionContent } from '../controllers/index.js';

const router = Router();

const ALLOWED_KEYS = ['brand', 'story'];

// Public: Get structured section content
router.get(
  '/:key',
  [param('key').isIn(ALLOWED_KEYS).withMessage('Invalid section key')],
  validate,
  getSectionContent
);

// Admin: Update structured section content
router.put(
  '/:key',
  protect,
  authorize('admin', 'superadmin'),
  uploadMiddleware.uploadSingle,
  uploadMiddleware.handleUploadError,
  [param('key').isIn(ALLOWED_KEYS).withMessage('Invalid section key')],
  validate,
  updateSectionContent
);

export default router;
