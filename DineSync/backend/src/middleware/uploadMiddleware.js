const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const MAX_SIZE = (parseInt(process.env.MAX_FILE_SIZE_MB, 10) || 5) * 1024 * 1024; // 5MB

// Allowed mime types
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

// Storage generator for specific directories
const createStorage = (destinationFolder) => {
  const uploadPath = path.resolve(__dirname, '../../uploads', destinationFolder);
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }

  return multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeName = `${destinationFolder}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
      cb(null, safeName);
    }
  });
};

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'), false);
  }
};

const restaurantUpload = multer({
  storage: createStorage('restaurants'),
  limits: { fileSize: MAX_SIZE },
  fileFilter
});

const menuUpload = multer({
  storage: createStorage('menu'),
  limits: { fileSize: MAX_SIZE },
  fileFilter
});

module.exports = {
  uploadRestaurantImages: restaurantUpload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'images', maxCount: 6 }
  ]),
  uploadRestaurantLogo: restaurantUpload.single('logo'),
  uploadRestaurantPhotos: restaurantUpload.array('images', 6),
  uploadMenuItemImage: menuUpload.single('image')
};
