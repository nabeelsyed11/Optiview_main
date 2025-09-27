const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { cloudinary } = require('../config/cloudinary');

// Multer configuration for memory storage (for Cloudinary)
const memoryStorage = multer.memoryStorage();

// File filter to accept only images
const imageFilter = (req, file, cb) => {
    const filetypes = /jpe?g|png|webp/;
    const mimetypes = /image\/jpe?g|image\/png|image\/webp/;

    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = mimetypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb(new Error('Only .jpg, .jpeg, .png, and .webp formats are allowed!'), false);
    }
};

// Configure multer for file upload
const upload = multer({
    storage: memoryStorage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
        files: 5 // Maximum of 5 files
    }
});

// Middleware to handle single file upload
const uploadSingle = (fieldName) => {
    return (req, res, next) => {
        upload.single(fieldName)(req, res, async (err) => {
            if (err) {
                return res.status(400).json({
                    success: false,
                    message: err.message
                });
            }
            next();
        });
    };
};

// Middleware to handle multiple file uploads
const uploadMultiple = (fieldName, maxCount = 5) => {
    return (req, res, next) => {
        upload.array(fieldName, maxCount)(req, res, (err) => {
            if (err) {
                return res.status(400).json({
                    success: false,
                    message: err.message
                });
            }
            next();
        });
    };
};

// Middleware to handle file upload to Cloudinary
const uploadToCloudinary = async (req, res, next) => {
    try {
        if (!req.file && !req.files) {
            return next();
        }

        // Handle single file
        if (req.file) {
            const result = await cloudinary.uploader.upload(
                `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`,
                {
                    folder: 'optivue/uploads',
                    public_id: `${uuidv4()}-${Date.now()}`,
                    resource_type: 'auto'
                }
            );

            req.file.url = result.secure_url;
            req.file.public_id = result.public_id;
        }

        // Handle multiple files
        if (req.files && req.files.length > 0) {
            req.files = await Promise.all(
                req.files.map(async (file) => {
                    const result = await cloudinary.uploader.upload(
                        `data:${file.mimetype};base64,${file.buffer.toString('base64')}`,
                        {
                            folder: 'optivue/uploads',
                            public_id: `${uuidv4()}-${Date.now()}`,
                            resource_type: 'auto'
                        }
                    );

                    return {
                        ...file,
                        url: result.secure_url,
                        public_id: result.public_id
                    };
                })
            );
        }

        next();
    } catch (error) {
        console.error('Error uploading to Cloudinary:', error);
        return res.status(500).json({
            success: false,
            message: 'Error uploading file(s)'
        });
    }
};

module.exports = {
    uploadSingle,
    uploadMultiple,
    uploadToCloudinary
};
