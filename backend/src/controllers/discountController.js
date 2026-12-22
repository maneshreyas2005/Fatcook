import Discount from '../models/Discount.js';
import { catchAsync, AppError } from '../middleware/errorHandler.js';

// Public: Get active discounts
export const getActiveDiscounts = catchAsync(async (req, res, next) => {
  const now = new Date();
  
  const discounts = await Discount.find({
    isPublished: true,
    isActive: true,
    validFrom: { $lte: now },
    validUntil: { $gte: now }
  }).sort({ createdAt: -1 });
  
  res.status(200).json({
    success: true,
    count: discounts.length,
    data: discounts
  });
});

// Public: Get all published discounts
export const getPublishedDiscounts = catchAsync(async (req, res, next) => {
  const discounts = await Discount.find({
    isPublished: true,
    isActive: true
  }).sort({ createdAt: -1 });
  
  res.status(200).json({
    success: true,
    count: discounts.length,
    data: discounts
  });
});

// Public: Validate discount code
export const validateDiscountCode = catchAsync(async (req, res, next) => {
  const { code } = req.params;
  const { orderAmount, section } = req.query;
  
  const discount = await Discount.findOne({ 
    code: code.toUpperCase(),
    isPublished: true,
    isActive: true
  });
  
  if (!discount) {
    return res.status(404).json({
      success: false,
      message: 'Invalid discount code'
    });
  }
  
  if (!discount.isValid) {
    return res.status(400).json({
      success: false,
      message: 'Discount code has expired or is not yet valid'
    });
  }
  
  // Check minimum order amount
  if (discount.minOrderAmount > 0 && orderAmount) {
    if (parseFloat(orderAmount) < discount.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount of ₹${discount.minOrderAmount} required`
      });
    }
  }
  
  // Check applicable sections
  if (section && discount.applicableSections.length > 0) {
    if (!discount.applicableSections.includes(section) && !discount.applicableSections.includes('all')) {
      return res.status(400).json({
        success: false,
        message: 'Discount not applicable to this section'
      });
    }
  }
  
  // Calculate discount amount
  let discountAmount = 0;
  if (orderAmount) {
    const amount = parseFloat(orderAmount);
    if (discount.discountType === 'percentage') {
      discountAmount = (amount * discount.discountValue) / 100;
      if (discount.maxDiscountAmount && discountAmount > discount.maxDiscountAmount) {
        discountAmount = discount.maxDiscountAmount;
      }
    } else {
      discountAmount = discount.discountValue;
    }
  }
  
  res.status(200).json({
    success: true,
    data: {
      ...discount.toObject(),
      discountAmount: Math.round(discountAmount * 100) / 100
    }
  });
});

// Admin: Get all discounts with pagination
export const getAdminDiscounts = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  
  const filter = {};
  if (req.query.isPublished) filter.isPublished = req.query.isPublished === 'true';
  if (req.query.isActive) filter.isActive = req.query.isActive === 'true';
  if (req.query.search) {
    filter.$text = { $search: req.query.search };
  }
  
  const [discounts, total] = await Promise.all([
    Discount.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email'),
    Discount.countDocuments(filter)
  ]);
  
  res.status(200).json({
    success: true,
    count: discounts.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: discounts
  });
});

// Admin: Get single discount
export const getAdminDiscount = catchAsync(async (req, res, next) => {
  const discount = await Discount.findById(req.params.id).populate('createdBy', 'name email');
  
  if (!discount) {
    return next(new AppError('Discount not found', 404));
  }
  
  res.status(200).json({
    success: true,
    data: discount
  });
});

// Admin: Create discount
export const createDiscount = catchAsync(async (req, res, next) => {
  const { 
    name, description, code, discountType, discountValue, 
    minOrderAmount, maxDiscountAmount, validFrom, validUntil, 
    applicableSections, isPublished 
  } = req.body;
  
  const discount = await Discount.create({
    name,
    description,
    code: code.toUpperCase(),
    discountType: discountType || 'percentage',
    discountValue: parseFloat(discountValue),
    minOrderAmount: parseFloat(minOrderAmount) || 0,
    maxDiscountAmount: maxDiscountAmount ? parseFloat(maxDiscountAmount) : undefined,
    validFrom: new Date(validFrom),
    validUntil: new Date(validUntil),
    applicableSections: applicableSections ? JSON.parse(applicableSections) : [],
    isPublished: isPublished === 'true' || isPublished === true,
    createdBy: req.admin.id,
    publishedAt: isPublished === 'true' || isPublished === true ? new Date() : null
  });
  
  res.status(201).json({
    success: true,
    message: 'Discount created successfully',
    data: discount
  });
});

// Admin: Update discount
export const updateDiscount = catchAsync(async (req, res, next) => {
  const discount = await Discount.findById(req.params.id);
  
  if (!discount) {
    return next(new AppError('Discount not found', 404));
  }
  
  const { 
    name, description, code, discountType, discountValue, 
    minOrderAmount, maxDiscountAmount, validFrom, validUntil, 
    applicableSections, isPublished, isActive 
  } = req.body;
  
  // Update fields
  if (name !== undefined) discount.name = name;
  if (description !== undefined) discount.description = description;
  if (code !== undefined) discount.code = code.toUpperCase();
  if (discountType !== undefined) discount.discountType = discountType;
  if (discountValue !== undefined) discount.discountValue = parseFloat(discountValue);
  if (minOrderAmount !== undefined) discount.minOrderAmount = parseFloat(minOrderAmount);
  if (maxDiscountAmount !== undefined) discount.maxDiscountAmount = maxDiscountAmount ? parseFloat(maxDiscountAmount) : undefined;
  if (validFrom !== undefined) discount.validFrom = new Date(validFrom);
  if (validUntil !== undefined) discount.validUntil = new Date(validUntil);
  if (applicableSections !== undefined) discount.applicableSections = JSON.parse(applicableSections);
  if (isActive !== undefined) discount.isActive = isActive === 'true' || isActive === true;
  
  // Handle publish status change
  if (isPublished !== undefined) {
    const wasPublished = discount.isPublished;
    discount.isPublished = isPublished === 'true' || isPublished === true;
    if (!wasPublished && discount.isPublished) {
      discount.publishedAt = new Date();
    }
  }
  
  await discount.save();
  
  res.status(200).json({
    success: true,
    message: 'Discount updated successfully',
    data: discount
  });
});

// Admin: Toggle publish status
export const toggleDiscountPublish = catchAsync(async (req, res, next) => {
  const discount = await Discount.findById(req.params.id);
  
  if (!discount) {
    return next(new AppError('Discount not found', 404));
  }
  
  discount.isPublished = !discount.isPublished;
  if (discount.isPublished) {
    discount.publishedAt = new Date();
  }
  
  await discount.save();
  
  res.status(200).json({
    success: true,
    message: `Discount ${discount.isPublished ? 'published' : 'unpublished'} successfully`,
    data: { isPublished: discount.isPublished }
  });
});

// Admin: Delete discount
export const deleteDiscount = catchAsync(async (req, res, next) => {
  const discount = await Discount.findById(req.params.id);
  
  if (!discount) {
    return next(new AppError('Discount not found', 404));
  }
  
  await discount.deleteOne();
  
  res.status(200).json({
    success: true,
    message: 'Discount deleted successfully'
  });
});

// Admin: Bulk delete
export const bulkDeleteDiscounts = catchAsync(async (req, res, next) => {
  const { ids } = req.body;
  
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return next(new AppError('Discount IDs array required', 400));
  }
  
  await Discount.deleteMany({ _id: { $in: ids } });
  
  res.status(200).json({
    success: true,
    message: `${ids.length} discount(s) deleted successfully`
  });
});