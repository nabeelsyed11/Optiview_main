const ErrorResponse = require('../utils/errorResponse');

// Error handler middleware
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    // Log to console for dev
    console.error(err.stack.red);

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        const message = `Resource not found with id of ${err.value}`;
        error = new ErrorResponse(message, 404);
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        const message = 'Duplicate field value entered';
        error = new ErrorResponse(message, 400);
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message);
        error = new ErrorResponse(message, 400);
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        const message = 'Not authorized';
        error = new ErrorResponse(message, 401);
    }

    // JWT expired
    if (err.name === 'TokenExpiredError') {
        const message = 'Session expired, please login again';
        error = new ErrorResponse(message, 401);
    }

    // Multer errors
    if (err.name === 'MulterError') {
        let message = 'File upload error';
        if (err.code === 'LIMIT_FILE_SIZE') {
            message = 'File size too large. Max 5MB allowed';
        } else if (err.code === 'LIMIT_FILE_COUNT') {
            message = 'Too many files. Max 5 files allowed';
        } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            message = 'Unexpected field in file upload';
        }
        error = new ErrorResponse(message, 400);
    }

    // Send error response
    res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || 'Server Error'
    });
};

// 404 Not Found middleware
const notFound = (req, res, next) => {
    res.status(404).json({
        success: false,
        error: `Not Found - ${req.originalUrl}`
    });
};

module.exports = { errorHandler, notFound };
