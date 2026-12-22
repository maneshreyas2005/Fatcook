import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Ensure upload directories exist
const uploadDirs = [
  './uploads/sections',
  './uploads/festivals',
  './uploads/reviews',
  './uploads/dishes',
  './uploads/cuisines',
  './uploads/menu',
  './uploads/temp'
];

uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = './uploads/temp';
    
    if (req.baseUrl.includes('/sections') || req.path.includes('section')) {
      uploadPath = './uploads/sections';
    } else if (req.baseUrl.includes('/festivals') || req.path.includes('festival')) {
      uploadPath = './uploads/festivals';
    } else if (req.baseUrl.includes('/reviews') || req.path.includes('review')) {
      uploadPath = './uploads/reviews';
    } else if (req.baseUrl.includes('/signature-dishes')) {
      uploadPath = './uploads/dishes';
    } else if (req.baseUrl.includes('/cuisines')) {
      uploadPath = './uploads/cuisines';
    } else if (req.baseUrl.includes('/dishes')) {
      uploadPath = './uploads/menu';
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});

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
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880, // 5MB default
    files: 10
  }
});

// Specific upload configurations
export const uploadSectionImages = upload.array('images', 20);
export const uploadFestivalImage = upload.single('image');
export const uploadReviewImages = upload.array('images', 5);
export const uploadDishImage = upload.single('image');
export const uploadCuisineImage = upload.single('image');
export const uploadMenuDishImage = upload.single('image');
export const uploadSingle = upload.single('image');

// Error handling for multer
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size exceeds 5MB limit'
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files uploaded'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected file field'
      });
    }
  }
  
  if (err.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  
  next(err);
};

// Helper to get file URL
export const getFileUrl = (req, filename, folder = 'temp') => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return `${baseUrl}/uploads/${folder}/${filename}`;
};

// Helper to delete file
export const deleteFile = (filePath) => {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

// Helper to move file from temp to permanent location
export const moveFile = (tempPath, targetFolder, filename) => {
  const targetDir = `./uploads/${targetFolder}`;
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  const targetPath = path.join(targetDir, filename);
  fs.renameSync(tempPath, targetPath);
  return targetPath;
};