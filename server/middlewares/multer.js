import multer from 'multer';

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const storage = multer.memoryStorage();

export const uploadAvatar = (req, res, next) => {
  const handler = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB ceiling per Table 3.4
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
        const err = new Error('Unsupported media format. Please upload a JPEG, PNG, or WebP portrait (< 5 MB).');
        err.statusCode = 415;
        return cb(err);
      }
      cb(null, true);
    },
  }).single('image');

  handler(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          message: 'Portrait image exceeds 5 MB limit. Please upload a compressed JPEG/PNG.',
        });
      }
      return res.status(err.statusCode || 400).json({
        message: err.message || 'Invalid image upload.',
      });
    }
    next();
  });
};
