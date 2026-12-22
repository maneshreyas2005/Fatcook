import SiteSettings from '../models/SiteSettings.js';
import { catchAsync, AppError } from '../middleware/errorHandler.js';

// Public: Get site settings
export const getSiteSettings = catchAsync(async (req, res, next) => {
  const settings = await SiteSettings.getSettings();
  
  // Return only public fields
  const publicSettings = {
    restaurantName: settings.restaurantName,
    tagline: settings.tagline,
    description: settings.description,
    phoneNumbers: settings.phoneNumbers,
    email: settings.email,
    whatsappNumber: settings.whatsappNumber,
    address: settings.address,
    hours: settings.hours,
    socialLinks: settings.socialLinks,
    platformLinks: settings.platformLinks,
    visitFeatures: settings.visitFeatures,
    brandColors: settings.brandColors,
    features: settings.features,
    seo: settings.seo
  };
  
  res.status(200).json({
    success: true,
    data: publicSettings
  });
});

// Admin: Get full site settings
export const getAdminSiteSettings = catchAsync(async (req, res, next) => {
  const settings = await SiteSettings.getSettings();
  
  res.status(200).json({
    success: true,
    data: settings
  });
});

// Admin: Update site settings
export const updateSiteSettings = catchAsync(async (req, res, next) => {
  const settings = await SiteSettings.getSettings();
  
  const {
    restaurantName,
    tagline,
    description,
    phoneNumbers,
    email,
    whatsappNumber,
    address,
    hours,
    socialLinks,
    platformLinks,
    visitFeatures,
    brandColors,
    features,
    seo,
    maintenanceMode
  } = req.body;
  
  if (restaurantName !== undefined) settings.restaurantName = restaurantName;
  if (tagline !== undefined) settings.tagline = tagline;
  if (description !== undefined) settings.description = description;
  if (phoneNumbers !== undefined) settings.phoneNumbers = phoneNumbers;
  if (email !== undefined) settings.email = email;
  if (whatsappNumber !== undefined) settings.whatsappNumber = whatsappNumber;
  if (address !== undefined) settings.address = address;
  if (hours !== undefined) settings.hours = hours;
  if (socialLinks !== undefined) settings.socialLinks = socialLinks;
  if (platformLinks !== undefined) settings.platformLinks = platformLinks;
  if (visitFeatures !== undefined) settings.visitFeatures = visitFeatures;
  if (brandColors !== undefined) settings.brandColors = brandColors;
  if (features !== undefined) settings.features = features;
  if (seo !== undefined) settings.seo = seo;
  if (maintenanceMode !== undefined) settings.maintenanceMode = maintenanceMode;
  
  settings.updatedBy = req.admin.id;
  
  await settings.save();
  
  res.status(200).json({
    success: true,
    message: 'Site settings updated successfully',
    data: settings
  });
});

// Admin: Reset to defaults
export const resetSiteSettings = catchAsync(async (req, res, next) => {
  await SiteSettings.deleteMany({});
  
  const settings = await SiteSettings.getSettings();
  
  res.status(200).json({
    success: true,
    message: 'Site settings reset to defaults',
    data: settings
  });
});

// Admin: Export settings
export const exportSiteSettings = catchAsync(async (req, res, next) => {
  const settings = await SiteSettings.getSettings();
  
  const exportData = {
    settings: settings.toObject(),
    exportedAt: new Date().toISOString(),
    version: '1.0'
  };
  
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename=fatcook-settings-${new Date().toISOString().split('T')[0]}.json`);
  
  res.status(200).json(exportData);
});

// Admin: Import settings
export const importSiteSettings = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No file uploaded', 400));
  }
  
  let importData;
  try {
    importData = JSON.parse(req.file.buffer.toString());
  } catch (error) {
    return next(new AppError('Invalid JSON file', 400));
  }
  
  if (!importData.settings) {
    return next(new AppError('Invalid settings file format', 400));
  }
  
  const settings = await SiteSettings.getSettings();
  
  // Update settings with imported data
  Object.assign(settings, importData.settings);
  settings.updatedBy = req.admin.id;
  
  await settings.save();
  
  res.status(200).json({
    success: true,
    message: 'Settings imported successfully',
    data: settings
  });
});