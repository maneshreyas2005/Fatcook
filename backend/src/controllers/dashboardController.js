import SectionImage from '../models/SectionImage.js';
import Festival from '../models/Festival.js';
import Discount from '../models/Discount.js';
import Review from '../models/Review.js';
import Admin from '../models/Admin.js';
import Dish from '../models/Dish.js';
import SignatureDish from '../models/SignatureDish.js';
import Cuisine from '../models/Cuisine.js';
import Inquiry from '../models/Inquiry.js';
import { catchAsync } from '../middleware/errorHandler.js';

// Get dashboard statistics
export const getDashboardStats = catchAsync(async (req, res, next) => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  const [
    totalImages,
    totalFestivals,
    activeFestivals,
    upcomingFestivals,
    totalDiscounts,
    activeDiscounts,
    totalReviews,
    publishedReviews,
    featuredReviews,
    averageRating,
    recentReviews,
    recentFestivals,
    recentDiscounts,
    imagesBySection,
    reviewsByMonth,
    totalDishes,
    activeDishes,
    vegetarianDishes,
    bestsellerDishes,
    totalSignatureDishes,
    totalCuisines,
    totalInquiries,
    newInquiries,
    recentInquiries,
    recentDishes
  ] = await Promise.all([
    // Total images
    SectionImage.countDocuments(),
    
    // Festival stats
    Festival.countDocuments(),
    Festival.countDocuments({ isPublished: true, isActive: true, endDate: { $gte: now } }),
    Festival.countDocuments({ isPublished: true, isActive: true, startDate: { $gt: now } }),
    
    // Discount stats
    Discount.countDocuments(),
    Discount.countDocuments({ isPublished: true, isActive: true, validFrom: { $lte: now }, validUntil: { $gte: now } }),
    
    // Review stats
    Review.countDocuments(),
    Review.countDocuments({ isPublished: true }),
    Review.countDocuments({ isPublished: true, isFeatured: true }),
    Review.aggregate([
      { $match: { isPublished: true } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]),
    
    // Recent activity
    Review.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('customerName rating title createdAt'),
    
    Festival.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name startDate endDate isPublished priority'),
    
    Discount.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name code discountValue validUntil isPublished'),
    
    // Images by section
    SectionImage.aggregate([
      { $group: { _id: '$sectionId', count: { $sum: 1 } } }
    ]),
    
    // Reviews by month (last 6 months)
    Review.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) }
        }
      },
      {
        $group: {
          _id: { 
            year: { $year: '$createdAt' }, 
            month: { $month: '$createdAt' } 
          },
          count: { $sum: 1 },
          avgRating: { $avg: '$rating' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]),
    
    // Menu & Business stats
    Dish.countDocuments(),
    Dish.countDocuments({ isAvailable: true }),
    Dish.countDocuments({ isVegetarian: true }),
    Dish.countDocuments({ tags: 'bestseller' }),
    SignatureDish.countDocuments({ isPublished: true }),
    Cuisine.countDocuments({ isPublished: true }),
    Inquiry.countDocuments(),
    Inquiry.countDocuments({ status: 'new' }),
    Inquiry.find().sort({ createdAt: -1 }).limit(5).select('customerName phone partySize preferredDate status createdAt'),
    Dish.find().sort({ updatedAt: -1 }).limit(5).select('name category price isAvailable updatedAt')
  ]);
  
  // Fix: isVegan isn't a field - let me check the model
  // Actually we added isVegan... wait, let me re-check. The model has isVegetarian but not isVegan.
  // Let me adjust - we'll count dishes that don't have meat tags or just use isVegetarian
  const avgRating = averageRating.length > 0 ? Math.round(averageRating[0].avgRating * 10) / 10 : 0;
  
  res.status(200).json({
    success: true,
    data: {
      overview: {
        totalImages,
        totalFestivals,
        activeFestivals,
        upcomingFestivals,
        totalDiscounts,
        activeDiscounts,
        totalReviews,
        publishedReviews,
        featuredReviews,
        averageRating: avgRating,
        totalDishes,
        activeDishes,
        vegetarianDishes,
        bestsellerDishes,
        totalSignatureDishes,
        totalCuisines,
        totalInquiries,
        newInquiries
      },
      recentActivity: {
        reviews: recentReviews,
        festivals: recentFestivals,
        discounts: recentDiscounts,
        inquiries: recentInquiries,
        dishes: recentDishes
      },
      charts: {
        imagesBySection: imagesBySection.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        reviewsByMonth: reviewsByMonth.map(item => ({
          month: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
          count: item.count,
          avgRating: Math.round(item.avgRating * 10) / 10
        }))
      }
    }
  });
});

// Get quick stats for sidebar
export const getQuickStats = catchAsync(async (req, res, next) => {
  const now = new Date();
  
  const [
    totalImages,
    activeFestivals,
    activeDiscounts,
    pendingReviews
  ] = await Promise.all([
    SectionImage.countDocuments(),
    Festival.countDocuments({ isPublished: true, isActive: true, endDate: { $gte: now } }),
    Discount.countDocuments({ isPublished: true, isActive: true, validFrom: { $lte: now }, validUntil: { $gte: now } }),
    Review.countDocuments({ isPublished: false })
  ]);
  
  res.status(200).json({
    success: true,
    data: {
      totalImages,
      activeFestivals,
      activeDiscounts,
      pendingReviews
    }
  });
});