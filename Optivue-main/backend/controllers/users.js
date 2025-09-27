const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const User = require('../models/User');

// @desc    Get user profile
// @route   GET /api/users/me
// @access  Private
exports.getUserProfile = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
        return next(
            new ErrorResponse('User not found', 404)
        );
    }
    
    res.status(200).json({
        success: true,
        data: user
    });
});

// @desc    Update user profile
// @route   PUT /api/users/me
// @access  Private
exports.updateProfile = asyncHandler(async (req, res, next) => {
    const fieldsToUpdate = {
        name: req.body.name || req.user.name,
        email: req.body.email || req.user.email,
        phone: req.body.phone || req.user.phone,
        'address.street': req.body.street || req.user.address?.street,
        'address.city': req.body.city || req.user.address?.city,
        'address.state': req.body.state || req.user.address?.state,
        'address.zipCode': req.body.zipCode || req.user.address?.zipCode,
        'address.country': req.body.country || req.user.address?.country
    };
    
    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
        new: true,
        runValidators: true
    }).select('-password');
    
    res.status(200).json({
        success: true,
        data: user
    });
});

// @desc    Update user password
// @route   PUT /api/users/updatepassword
// @access  Private
exports.updatePassword = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id).select('+password');
    
    // Check current password
    if (!(await user.matchPassword(req.body.currentPassword))) {
        return next(new ErrorResponse('Current password is incorrect', 401));
    }
    
    user.password = req.body.newPassword;
    await user.save();
    
    // Create token
    const token = user.getSignedJwtToken();
    
    res.status(200).json({
        success: true,
        token,
        user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});

// @desc    Save user prescription
// @route   PUT /api/users/prescription
// @access  Private
exports.savePrescription = asyncHandler(async (req, res, next) => {
    const { leftEye, rightEye } = req.body;
    
    const prescription = {
        leftEye: {
            sphere: leftEye.sphere,
            cylinder: leftEye.cylinder,
            axis: leftEye.axis,
            pupillaryDistance: leftEye.pupillaryDistance
        },
        rightEye: {
            sphere: rightEye.sphere,
            cylinder: rightEye.cylinder,
            axis: rightEye.axis,
            pupillaryDistance: rightEye.pupillaryDistance
        },
        hasPrescription: true
    };
    
    const user = await User.findByIdAndUpdate(
        req.user.id,
        { prescription },
        { new: true, runValidators: true }
    ).select('-password');
    
    res.status(200).json({
        success: true,
        data: user.prescription
    });
});

// @desc    Get user orders
// @route   GET /api/users/orders
// @access  Private
exports.getUserOrders = asyncHandler(async (req, res, next) => {
    const orders = await Order.find({ user: req.user.id });
    
    res.status(200).json({
        success: true,
        count: orders.length,
        data: orders
    });
});

// @desc    Get user wishlist
// @route   GET /api/users/wishlist
// @access  Private
exports.getWishlist = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id).populate('wishlist');
    
    res.status(200).json({
        success: true,
        count: user.wishlist.length,
        data: user.wishlist
    });
});

// @desc    Add to wishlist
// @route   POST /api/users/wishlist/:productId
// @access  Private
exports.addToWishlist = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id);
    
    // Check if product is already in wishlist
    if (user.wishlist.includes(req.params.productId)) {
        return next(new ErrorResponse('Product already in wishlist', 400));
    }
    
    user.wishlist.push(req.params.productId);
    await user.save();
    
    res.status(200).json({
        success: true,
        data: user.wishlist
    });
});

// @desc    Remove from wishlist
// @route   DELETE /api/users/wishlist/:productId
// @access  Private
exports.removeFromWishlist = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id);
    
    // Check if product is in wishlist
    const index = user.wishlist.indexOf(req.params.productId);
    if (index === -1) {
        return next(new ErrorResponse('Product not found in wishlist', 404));
    }
    
    user.wishlist.splice(index, 1);
    await user.save();
    
    res.status(200).json({
        success: true,
        data: user.wishlist
    });
});

// @desc    Save user address
// @route   PUT /api/users/address
// @access  Private
exports.saveAddress = asyncHandler(async (req, res, next) => {
    const address = {
        street: req.body.street,
        city: req.body.city,
        state: req.body.state,
        zipCode: req.body.zipCode,
        country: req.body.country
    };
    
    const user = await User.findByIdAndUpdate(
        req.user.id,
        { address },
        { new: true, runValidators: true }
    ).select('-password');
    
    res.status(200).json({
        success: true,
        data: user.address
    });
});
