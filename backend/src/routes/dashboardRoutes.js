import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { getDashboardStats, getQuickStats } from '../controllers/index.js';

const router = Router();

// All routes require authentication
router.use(protect);
router.use(authorize('admin', 'superadmin'));

// Dashboard stats
router.get('/stats', getDashboardStats);

// Quick stats for sidebar
router.get('/quick-stats', getQuickStats);

export default router;