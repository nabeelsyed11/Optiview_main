const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const Order = require('../models/Order');
const Product = require('../models/Product');
const sendEmail = require('../utils/sendEmail');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = asyncHandler(async (req, res, next) => {
    const {
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        coupon
    } = req.body;

    if (orderItems && orderItems.length === 0) {
        return next(new ErrorResponse('No order items', 400));
    }

    // Verify product availability and update stock
    for (const item of orderItems) {
        const product = await Product.findById(item.product);
        
        if (!product) {
            return next(new ErrorResponse(`Product not found with id of ${item.product}`, 404));
        }

        // Check if product is in stock
        if (product.inStock === false || product.countInStock < item.qty) {
            return next(new ErrorResponse(`Product ${product.name} is out of stock or does not have enough quantity`, 400));
        }

        // Update product stock
        product.countInStock -= item.qty;
        await product.save();
    }

    const order = new Order({
        orderItems,
        user: req.user._id,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        coupon
    });

    const createdOrder = await order.save();

    // Send order confirmation email
    const message = `Your order has been placed successfully!\n\nOrder ID: ${createdOrder._id}\nTotal: $${createdOrder.totalPrice}\n\nThank you for shopping with us!`;

    try {
        await sendEmail({
            email: req.user.email,
            subject: 'Order Confirmation',
            message
        });
    } catch (err) {
        console.error('Failed to send order confirmation email:', err);
    }

    res.status(201).json(createdOrder);
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = asyncHandler(async (req, res, next) => {
    const order = await Order.findById(req.params.id).populate(
        'user',
        'name email'
    );

    if (!order) {
        return next(
            new ErrorResponse(`Order not found with id of ${req.params.id}`, 404)
        );
    }

    // Make sure user is order owner or admin
    if (
        order.user._id.toString() !== req.user.id &&
        req.user.role !== 'admin'
    ) {
        return next(
            new ErrorResponse(
                `User ${req.user.id} is not authorized to view this order`,
                401
            )
        );
    }

    res.status(200).json({
        success: true,
        data: order
    });
});

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
exports.updateOrderToPaid = asyncHandler(async (req, res, next) => {
    const order = await Order.findById(req.params.id);

    if (!order) {
        return next(
            new ErrorResponse(`Order not found with id of ${req.params.id}`, 404)
        );
    }

    // Verify payment with payment gateway (e.g., Stripe, Razorpay)
    // This is a simplified example - in a real app, you would verify the payment with your payment processor
    
    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentResult = {
        id: req.body.id,
        status: req.body.status,
        update_time: req.body.update_time,
        email_address: req.body.email_address
    };

    const updatedOrder = await order.save();

    res.status(200).json({
        success: true,
        data: updatedOrder
    });
});

// @desc    Update order to delivered
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
exports.updateOrderToDelivered = asyncHandler(async (req, res, next) => {
    const order = await Order.findById(req.params.id);

    if (!order) {
        return next(
            new ErrorResponse(`Order not found with id of ${req.params.id}`, 404)
        );
    }

    order.isDelivered = true;
    order.deliveredAt = Date.now();
    order.status = 'delivered';

    const updatedOrder = await order.save();

    // Send delivery confirmation email
    const message = `Your order #${order._id} has been delivered!\n\nThank you for shopping with us!`;

    try {
        await sendEmail({
            email: order.user.email,
            subject: 'Order Delivered',
            message
        });
    } catch (err) {
        console.error('Failed to send delivery confirmation email:', err);
    }

    res.status(200).json({
        success: true,
        data: updatedOrder
    });
});

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = asyncHandler(async (req, res, next) => {
    const orders = await Order.find({ user: req.user._id });
    res.status(200).json({
        success: true,
        count: orders.length,
        data: orders
    });
});

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
exports.getOrders = asyncHandler(async (req, res, next) => {
    const orders = await Order.find({}).populate('user', 'id name');
    res.status(200).json({
        success: true,
        count: orders.length,
        data: orders
    });
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
    const { status, trackingNumber, shippingCarrier, notes } = req.body;
    
    const order = await Order.findById(req.params.id);

    if (!order) {
        return next(
            new ErrorResponse(`Order not found with id of ${req.params.id}`, 404)
        );
    }

    // Update order status
    order.status = status;
    
    // Add tracking info if provided
    if (trackingNumber) {
        order.trackingNumber = trackingNumber;
    }
    
    if (shippingCarrier) {
        order.shippingCarrier = shippingCarrier;
    }
    
    // Add notes if provided
    if (notes) {
        order.notes = notes;
    }

    // If order is marked as shipped, update shippedAt
    if (status === 'shipped' && !order.shippedAt) {
        order.shippedAt = Date.now();
        
        // Send shipping confirmation email
        const message = `Your order #${order._id} has been shipped!\n\n`;
        
        if (trackingNumber && shippingCarrier) {
            message += `Tracking Number: ${trackingNumber}\n`;
            message += `Shipping Carrier: ${shippingCarrier}\n\n`;
        }
        
        message += 'Thank you for shopping with us!';
        
        try {
            await sendEmail({
                email: order.user.email,
                subject: 'Order Shipped',
                message
            });
        } catch (err) {
            console.error('Failed to send shipping confirmation email:', err);
        }
    }

    const updatedOrder = await order.save();

    res.status(200).json({
        success: true,
        data: updatedOrder
    });
});

// @desc    Get monthly income
// @route   GET /api/orders/income
// @access  Private/Admin
exports.getMonthlyIncome = asyncHandler(async (req, res, next) => {
    const date = new Date();
    const lastYear = new Date(date.setFullYear(date.getFullYear() - 1));

    try {
        const income = await Order.aggregate([
            {
                $match: {
                    createdAt: { $gte: lastYear },
                    isPaid: true
                }
            },
            {
                $project: {
                    month: { $month: "$createdAt" },
                    sales: "$totalPrice"
                }
            },
            {
                $group: {
                    _id: "$month",
                    total: { $sum: "$sales" }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        res.status(200).json({
            success: true,
            data: income
        });
    } catch (err) {
        return next(new ErrorResponse('Error fetching income data', 500));
    }
});
