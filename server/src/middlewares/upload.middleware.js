import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

// Cloudinary-backed storage (for booking creation with bike photos)
const cloudinaryStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "fixmybike",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 1200, quality: "auto" }],
  },
});

// Memory storage — for status updates where we manually upload to Cloudinary
// This lets the route work even when NO file is attached (normal status updates)
const memoryStorage = multer.memoryStorage();

export const uploadToCloudinary = multer({
  storage: cloudinaryStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed"), false);
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// Optional upload — uses memory storage, does NOT crash if no file is sent
export const optionalUpload = multer({
  storage: memoryStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(null, false); // silently skip non-images
  },
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Helper: manually push buffer files to Cloudinary
export const uploadBuffersToCloudinary = async (files) => {
  if (!files || files.length === 0) return [];
  
  const uploads = files.map((file) => {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "fixmybike", transformation: [{ width: 1200, quality: "auto" }] },
        (error, result) => {
          if (error) reject(error);
          else resolve(result.secure_url);
        }
      );
      stream.end(file.buffer);
    });
  });
  
  return Promise.all(uploads);
};

// Default export for backwards-compat (used on booking creation)
const upload = uploadToCloudinary;
export default upload;