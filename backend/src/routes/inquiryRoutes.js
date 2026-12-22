import { Router } from 'express';
import { body, param } from 'express-validator';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createInquiry,
  getAdminInquiries,
  updateInquiryStatus,
  deleteInquiry,
} from '../controllers/index.js';

const router = Router();

// Public submission
router.post(
  '/',
  [
    body('customerName').trim().isLength({ min: 1, max: 80 }).withMessage('Name is required'),
    body('phone').trim().isLength({ min: 7, max: 20 }).withMessage('Valid phone number is required'),
    body('email').optional({ values: 'falsy' }).isEmail().normalizeEmail(),
    body('type').optional().isIn(['reservation', 'catering', 'private_dining', 'general']),
    body('partySize').optional({ values: 'falsy' }).isInt({ min: 1, max: 100 }),
    body('preferredDate').optional({ values: 'falsy' }).isISO8601(),
    body('message').optional().trim().isLength({ max: 1000 }),
  ],
  validate,
  createInquiry
);

// Admin routes
router.use(protect);
router.use(authorize('admin', 'superadmin'));

router.get('/', getAdminInquiries);

router.patch(
  '/:id',
  [
    param('id').isMongoId(),
    body('status').optional().isIn(['new', 'confirmed', 'completed', 'cancelled']),
    body('adminNotes').optional().trim().isLength({ max: 500 }),
  ],
  validate,
  updateInquiryStatus
);

router.delete('/:id', [param('id').isMongoId()], validate, deleteInquiry);

export default router;
