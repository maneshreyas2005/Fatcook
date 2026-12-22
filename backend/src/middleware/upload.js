import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { uploadBufferToCloudinary, deleteFromCloudinaryByUrl } from '../config/cloudinary.js';

// Memory storage so uploaded buffers stream directly to Cloudinary
const storage = multer.memoryStorage();

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(file.mimetype) && allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, WebP, and GIF images are allowed.'), false);
  }
};

// Multer configuration
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 5242880, // 5MB default
    files: 20,
  },
});

const resolveFolder = (req, defaultFolder = 'temp') => {
  if (req.baseUrl.includes('/sections') || req.path.includes('section')) return 'sections';
  if (req.baseUrl.includes('/festivals') || req.path.includes('festival')) return 'festivals';
  if (req.baseUrl.includes('/reviews') || req.path.includes('review')) return 'reviews';
  if (req.baseUrl.includes('/signature-dishes')) return 'dishes';
  if (req.baseUrl.includes('/cuisines')) return 'cuisines';
  if (req.baseUrl.includes('/dishes')) return 'menu';
  return defaultFolder;
};

/**
 * Wraps a Multer middleware so any parsed file(s) are automatically uploaded
 * to Cloudinary and enriched with `cloudinaryUrl`, `path`, `filename`, `width`, `height`.
 */
const withCloudinary = (multerMiddleware, defaultFolder = 'general') => (req, res, next) => {
  multerMiddleware(req, res, async (err) => {
    if (err) return next(err);

    const folder = resolveFolder(req, defaultFolder);

    try {
      if (req.file?.buffer) {
        const result = await uploadBufferToCloudinary(req.file.buffer, folder, req.file.originalname);
        req.file.cloudinaryUrl = result.secure_url;
        req.file.cloudinaryPublicId = result.public_id;
        req.file.path = result.secure_url;
        req.file.filename = result.secure_url;
        req.file.width = result.width || 0;
        req.file.height = result.height || 0;
      }

      if (Array.isArray(req.files) && req.files.length > 0) {
        await Promise.all(
          req.files.map(async (file) => {
            if (!file?.buffer) return;
            const result = await uploadBufferToCloudinary(file.buffer, folder, file.originalname);
            file.cloudinaryUrl = result.secure_url;
            file.cloudinaryPublicId = result.public_id;
            file.path = result.secure_url;
            file.filename = result.secure_url;
            file.width = result.width || 0;
            file.height = result.height || 0;
          })
        );
      }

      next();
    } catch (uploadErr) {
      next(uploadErr);
    }
  });
};

// Specific upload configurations (auto-uploaded to Cloudinary)
export const uploadSectionImages = withCloudinary(upload.array('images', 20), 'sections');
export const uploadFestivalImage = withCloudinary(upload.single('image'), 'festivals');
export const uploadReviewImages = withCloudinary(upload.array('images', 5), 'reviews');
export const uploadDishImage = withCloudinary(upload.single('image'), 'dishes');
export const uploadCuisineImage = withCloudinary(upload.single('image'), 'cuisines');
export const uploadMenuDishImage = withCloudinary(upload.single('image'), 'menu');
export const uploadSingle = withCloudinary(upload.single('image'), 'general');

// Error handling for multer
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size exceeds 5MB limit',
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files uploaded',
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected file field',
      });
    }
  }

  if (err?.message?.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  next(err);
};

// Helper to get file URL (returns Cloudinary URL directly when already an https URL)
export const getFileUrl = (req, filename, folder = 'temp') => {
  if (typeof filename === 'string' && /^https?:\/\//i.test(filename)) {
    return filename;
  }
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return `${baseUrl}/uploads/${folder}/${filename}`;
};

// Helper to delete a local file or Cloudinary asset by URL/path
export const deleteFile = (filePath) => {
  if (typeof filePath === 'string' && filePath.includes('res.cloudinary.com')) {
    deleteFromCloudinaryByUrl(filePath);
    return;
  }
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

export const deleteImageAsset = async (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== 'string') return;
  if (imageUrl.includes('res.cloudinary.com')) {
    await deleteFromCloudinaryByUrl(imageUrl);
    return;
  }
  const match = imageUrl.match(/\/uploads\/([^/]+)\/([^?#]+)/);
  if (match) {
    const localPath = path.join('./uploads', match[1], match[2]);
    if (fs.existsSync(localPath)) {
      fs.unlinkSync(localPath);
    }
  }
};

// Kept for backward compatibility; Cloudinary URLs are already in their target folder
export const moveFile = (tempPath) => tempPath;
