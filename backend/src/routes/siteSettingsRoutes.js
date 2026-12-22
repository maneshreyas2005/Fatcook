import { Router } from 'express';
import { body } from 'express-validator';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadSingle, handleUploadError } from '../middleware/upload.js';
import {
  getSiteSettings,
  getAdminSiteSettings,
  updateSiteSettings,
  resetSiteSettings,
  exportSiteSettings,
  importSiteSettings
} from '../controllers/index.js';

const router = Router();

// Public route
router.get('/', getSiteSettings);

// Admin routes
router.use(protect);
router.use(authorize('admin', 'superadmin'));

// Get full settings
router.get('/admin', getAdminSiteSettings);

// Update settings
router.put('/admin', [
  body('restaurantName').optional().trim().isLength({ max: 100 }),
  body('tagline').optional().trim().isLength({ max: 200 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('phoneNumbers').optional().isArray(),
  body('phoneNumbers.*.number').optional().trim(),
  body('phoneNumbers.*.label').optional().trim(),
  body('email').optional().isEmail().normalizeEmail(),
  body('address').optional().isObject(),
  body('hours').optional().isObject(),
  body('socialLinks').optional().isObject(),
  body('platformLinks').optional().isObject(),
  body('brandColors').optional().isObject(),
  body('features').optional().isObject(),
  body('seo').optional().isObject(),
  body('maintenanceMode').optional().isObject()
], validate, updateSiteSettings);

// Reset to defaults
router.post('/admin/reset', resetSiteSettings);

// Export settings
router.get('/admin/export', exportSiteSettings);

// Import settings
router.post('/admin/import', 
  uploadSingle,
  handleUploadError,
  importSiteSettings
);

export default router;