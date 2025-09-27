const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    orderItems: [{
        product: {
            type: mongoose.Schema.ObjectId,
            ref: 'Product',
            required: true
        },
        name: {
            type: String,
            required: true
        },
        qty: {
            type: Number,
            required: true,
            min: [1, 'Quantity must be at least 1']
        },
        price: {
            type: Number,
            required: true
        },
        image: {
            type: String,
            required: true
        },
        color: {
            name: String,
            code: String
        },
        size: String,
        lensType: String,
        prescription: {
            leftEye: {
                sphere: Number,
                cylinder: Number,
                axis: Number,
                pupillaryDistance: Number
            },
            rightEye: {
                sphere: Number,
                cylinder: Number,
                axis: Number,
                pupillaryDistance: Number
            },
            hasPrescription: Boolean
        }
    }],
    shippingAddress: {
        fullName: {
            type: String,
            required: [true, 'Please add a full name']
        },
        address: {
            type: String,
            required: [true, 'Please add an address']
        },
        city: {
            type: String,
            required: [true, 'Please add a city']
        },
        state: {
            type: String,
            required: [true, 'Please add a state']
        },
        postalCode: {
            type: String,
            required: [true, 'Please add a postal code']
        },
        country: {
            type: String,
            required: [true, 'Please add a country']
        },
        phone: {
            type: String,
            required: [true, 'Please add a phone number']
        },
        email: {
            type: String,
            required: [true, 'Please add an email']
        }
    },
    paymentMethod: {
        type: String,
        required: [true, 'Please select a payment method'],
        enum: ['credit_card', 'debit_card', 'paypal', 'cod', 'stripe', 'razorpay']
    },
    paymentResult: {
        id: String,
        status: String,
        update_time: String,
        email_address: String
    },
    itemsPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    taxPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    shippingPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    totalPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    isPaid: {
        type: Boolean,
        required: true,
        default: false
    },
    paidAt: {
        type: Date
    },
    isDelivered: {
        type: Boolean,
        required: true,
        default: false
    },
    deliveredAt: {
        type: Date
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
        default: 'pending'
    },
    trackingNumber: String,
    shippingCarrier: String,
    notes: String,
    coupon: {
        code: String,
        discount: Number
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Calculate totals before saving
OrderSchema.pre('save', function(next) {
    // Calculate items price
    this.itemsPrice = this.orderItems.reduce((acc, item) => {
        return acc + (item.price * item.qty);
    }, 0);

    // Calculate shipping price (example: free shipping for orders over $50)
    this.shippingPrice = this.itemsPrice > 50 ? 0 : 10;

    // Calculate tax (example: 8% tax)
    this.taxPrice = Number((this.itemsPrice * 0.08).toFixed(2));

    // Calculate total price
    this.totalPrice = Number((this.itemsPrice + this.shippingPrice + this.taxPrice).toFixed(2));
    
    // Apply coupon discount if exists
    if (this.coupon && this.coupon.discount) {
        const discountAmount = (this.totalPrice * this.coupon.discount) / 100;
        this.totalPrice = Number((this.totalPrice - discountAmount).toFixed(2));
    }

    next();
});

// Populate user data when querying
OrderSchema.pre(/^find/, function(next) {
    this.populate('user', 'name email');
    this.populate('orderItems.product', 'name price images');
    next();
});

module.exports = mongoose.model('Order', OrderSchema);
