import { v2 as cloudinary } from 'cloudinary';
import path from 'path';

let isConfigured = false;

/**
 * Validates and initializes Cloudinary using either:
 * - CLOUDINARY_CLOUD_NAME + CLOUDINARY_API_KEY + CLOUDINARY_API_SECRET
 * - OR CLOUDINARY_URL (cloudinary://api_key:api_secret@cloud_name)
 * Fails startup immediately if credentials are missing.
 */
export const initCloudinary = () => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  const cloudinaryUrl = process.env.CLOUDINARY_URL?.trim();

  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    isConfigured = true;
    return cloudinary;
  }

  if (cloudinaryUrl) {
    // Parse cloudinary://api_key:api_secret@cloud_name
    try {
      const parsed = new URL(cloudinaryUrl);
      if (parsed.protocol === 'cloudinary:' && parsed.username && parsed.password && parsed.hostname) {
        cloudinary.config({
          cloud_name: parsed.hostname,
          api_key: decodeURIComponent(parsed.username),
          api_secret: decodeURIComponent(parsed.password),
          secure: true,
        });
        isConfigured = true;
        return cloudinary;
      }
    } catch {
      // Fall through to error
    }
  }

  console.error(
    'FATAL: Cloudinary configuration is required. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET (or CLOUDINARY_URL) in your environment.'
  );
  process.exit(1);
};

export const ensureCloudinaryReady = () => {
  if (!isConfigured) {
    initCloudinary();
  }
};

/**
 * Uploads an in-memory file buffer to Cloudinary under `fatcook/<folder>`.
 */
export const uploadBufferToCloudinary = (buffer, folder = 'general', originalname = 'image') => {
  ensureCloudinaryReady();

  const baseName = path
    .basename(originalname, path.extname(originalname))
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40) || 'image';

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `fatcook/${folder}`,
        public_id: `${baseName}-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
};

/**
 * Extracts a Cloudinary public_id from a secure_url and deletes it.
 * Safely no-ops for non-Cloudinary URLs (e.g., Unsplash defaults or legacy local URLs).
 */
export const extractCloudinaryPublicId = (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== 'string') return null;
  if (!imageUrl.includes('res.cloudinary.com')) return null;

  // Match /upload/(optional transforms)/(optional v12345/)<public_id>.<ext>
  const match = imageUrl.match(/\/image\/upload\/(?:[^/]+\/)*?(?:v\d+\/)?([^?#]+?)\.[a-zA-Z0-9]+(?:[?#].*)?$/);
  return match ? decodeURIComponent(match[1]) : null;
};

export const deleteFromCloudinaryByUrl = async (imageUrl) => {
  const publicId = extractCloudinaryPublicId(imageUrl);
  if (!publicId) return null;

  ensureCloudinaryReady();
  try {
    return await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (err) {
    console.error('Cloudinary delete failed for', publicId, err?.message);
    return null;
  }
};

export default cloudinary;
