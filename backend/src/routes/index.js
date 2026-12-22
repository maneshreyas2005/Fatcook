import { Router } from 'express';
import authRoutes from './authRoutes.js';
import sectionImageRoutes from './sectionImageRoutes.js';
import festivalRoutes from './festivalRoutes.js';
import discountRoutes from './discountRoutes.js';
import reviewRoutes from './reviewRoutes.js';
import siteSettingsRoutes from './siteSettingsRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import signatureDishRoutes from './signatureDishRoutes.js';
import sectionContentRoutes from './sectionContentRoutes.js';
import cuisineRoutes from './cuisineRoutes.js';
import dishRoutes from './dishRoutes.js';
import inquiryRoutes from './inquiryRoutes.js';
import sectionConfigRoutes from './sectionConfigRoutes.js';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API Routes
router.use('/auth', authRoutes);
router.use('/images', sectionImageRoutes);
router.use('/festivals', festivalRoutes);
router.use('/discounts', discountRoutes);
router.use('/reviews', reviewRoutes);
router.use('/settings', siteSettingsRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/signature-dishes', signatureDishRoutes);
router.use('/section-content', sectionContentRoutes);
router.use('/cuisines', cuisineRoutes);
router.use('/dishes', dishRoutes);
router.use('/inquiries', inquiryRoutes);
router.use('/section-layout', sectionConfigRoutes);
router.use('/dishes', dishRoutes);

export default router;