const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const sendEmail = require('../utils/sendEmail');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
    const users = await User.find({}).select('-password');
    
    res.status(200).json({
        success: true,
        count: users.length,
        data: users
    });
});

// @desc    Get single user
// @route   GET /api/admin/users/:id
// @access  Private/Admin
exports.getUser = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
        return next(
            new ErrorResponse(`User not found with id of ${req.params.id}`, 404)
        );
    }
    
    res.status(200).json({
        success: true,
        data: user
    });
});

// @desc    Create user
// @route   POST /api/admin/users
// @access  Private/Admin
exports.createUser = asyncHandler(async (req, res, next) => {
    const { name, email, password, role, phone } = req.body;
    
    // Create user
    const user = await User.create({
        name,
        email,
        password,
        role,
        phone
    });
    
    // Get token
    const token = user.getSignedJwtToken();
    
    res.status(201).json({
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

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
exports.updateUser = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.params.id);
    
    if (!user) {
        return next(
            new ErrorResponse(`User not found with id of ${req.params.id}`, 404)
        );
    }
    
    // Update user
    const fieldsToUpdate = {
        name: req.body.name || user.name,
        email: req.body.email || user.email,
        role: req.body.role || user.role,
        phone: req.body.phone || user.phone
    };
    
    const updatedUser = await User.findByIdAndUpdate(req.params.id, fieldsToUpdate, {
        new: true,
        runValidators: true
    }).select('-password');
    
    res.status(200).json({
        success: true,
        data: updatedUser
    });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.params.id);
    
    if (!user) {
        return next(
            new ErrorResponse(`User not found with id of ${req.params.id}`, 404)
        );
    }
    
    // Prevent deleting your own account
    if (user._id.toString() === req.user.id) {
        return next(
            new ErrorResponse('You cannot delete your own account', 400)
        );
    }
    
    await user.remove();
    
    res.status(200).json({
        success: true,
        data: {}
    });
});

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard-stats
// @access  Private/Admin
exports.getDashboardStats = asyncHandler(async (req, res, next) => {
    // Get total number of users (excluding admins)
    const totalUsers = await User.countDocuments({ role: 'user' });
    
    // Get total number of products
    const totalProducts = await Product.countDocuments();
    
    // Get total number of orders
    const totalOrders = await Order.countDocuments();
    
    // Get total sales
    const orders = await Order.find({ isPaid: true });
    const totalSales = orders.reduce((sum, order) => sum + order.totalPrice, 0);
    
    // Get recent orders
    const recentOrders = await Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('user', 'name email');
    
    // Get sales by month for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlySales = await Order.aggregate([
        {
            $match: {
                isPaid: true,
                createdAt: { $gte: sixMonthsAgo }
            }
        },
        {
            $group: {
                _id: { $month: "$createdAt" },
                totalSales: { $sum: "$totalPrice" },
                count: { $sum: 1 }
            }
        },
        {
            $sort: { _id: 1 }
        }
    ]);
    
    // Get top selling products
    const topProducts = await Order.aggregate([
        { $unwind: "$orderItems" },
        {
            $group: {
                _id: "$orderItems.product",
                name: { $first: "$orderItems.name" },
                count: { $sum: "$orderItems.qty" },
                revenue: { $sum: { $multiply: ["$orderItems.price", "$orderItems.qty"] } }
            }
        },
        { $sort: { count: -1 } },
        { $limit: 5 }
    ]);
    
    res.status(200).json({
        success: true,
        data: {
            stats: {
                totalUsers,
                totalProducts,
                totalOrders,
                totalSales: Math.round(totalSales * 100) / 100
            },
            monthlySales,
            recentOrders,
            topProducts
        }
    });
});

// @desc    Send email to users
// @route   POST /api/admin/send-email
// @access  Private/Admin
exports.sendEmailToUsers = asyncHandler(async (req, res, next) => {
    const { subject, message, userType } = req.body;
    
    if (!subject || !message) {
        return next(new ErrorResponse('Please provide subject and message', 400));
    }
    
    let users = [];
    
    // Get users based on userType
    if (userType === 'all') {
        users = await User.find({});
    } else if (userType === 'customers') {
        users = await User.find({ role: 'user' });
    } else if (userType === 'selected') {
        if (!req.body.recipients || !Array.isArray(req.body.recipients) || req.body.recipients.length === 0) {
            return next(new ErrorResponse('Please select at least one recipient', 400));
        }
        users = await User.find({ _id: { $in: req.body.recipients } });
    } else {
        return next(new ErrorResponse('Invalid user type', 400));
    }
    
    // Send email to each user
    try {
        for (const user of users) {
            await sendEmail({
                email: user.email,
                subject,
                message: `Hello ${user.name},\n\n${message}\n\nBest regards,\nThe OptiVue Team`
            });
        }
        
        res.status(200).json({
            success: true,
            message: `Email sent to ${users.length} users`
        });
    } catch (err) {
        console.error('Error sending emails:', err);
        return next(new ErrorResponse('Error sending emails', 500));
    }
});
