import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "cloudinary";

// Get the v2 API from cloudinary
const cloudinaryV2 = cloudinary.v2;

// Lazy initialization function (silent)
const ensureCloudinaryConfigured = () => {
  const config = cloudinaryV2.config();
  if (config.cloud_name && config.api_key && config.api_secret) {
    return; // Already configured
  }

  cloudinaryV2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
};

// Function to test and log Cloudinary connection
export const initializeCloudinary = async () => {
  // Return a status object instead of logging
  const status = {
    cloudName: !!process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: !!process.env.CLOUDINARY_API_KEY,
    apiSecret: !!process.env.CLOUDINARY_API_SECRET,
  };

  if (status.cloudName && status.apiKey && status.apiSecret) {
    status.ready = true;
    status.uploadUrl =
      "https://api.cloudinary.com/v1_1/" +
      process.env.CLOUDINARY_CLOUD_NAME +
      "/image/upload";
  } else {
    status.ready = false;
  }

  return status;
};

// Upload middleware will be created on demand
// (no debug logging in production code)

export const upload = (req, res, next) => {
  // Create the upload middleware only when actually used
  ensureCloudinaryConfigured(); // Make sure cloudinary is configured first

  const storage = new CloudinaryStorage({
    cloudinary: cloudinaryV2,
    params: {
      folder: "virtual-wardrobe",
      allowed_formats: ["jpg", "jpeg", "png", "webp", "gif", "bmp", "tiff"],
      transformation: [
        // Smart compression and optimization
        {
          width: 1200,
          height: 1200,
          crop: "limit", // Don't upscale, only downscale if needed
          quality: "auto:good", // Automatic quality optimization
          fetch_format: "auto", // Automatic format selection (WebP, AVIF when supported)
          flags: "progressive", // Progressive JPEG for faster loading
        },
      ],
    },
  });

  const uploadMiddleware = multer({
    storage: storage,
    limits: {
      fileSize: 50 * 1024 * 1024, // 50MB limit - much more reasonable for modern cameras
      files: 5, // Max 5 files per upload
    },
    fileFilter: (req, file, cb) => {
      if (file.mimetype && file.mimetype.startsWith("image/")) {
        cb(null, true);
      } else {
        cb(new Error("Only image files are allowed"), false);
      }
    },
  }).array("images", 5);
  return uploadMiddleware(req, res, next);
};

export const deleteFromCloudinary = async (publicId) => {
  try {
    ensureCloudinaryConfigured(); // Make sure cloudinary is configured
    const result = await cloudinaryV2.uploader.destroy(publicId);
    return result;
  } catch (error) {
    // Rethrow so caller can handle/log as needed
    throw error;
  }
};

export default cloudinaryV2;
