const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a product name'],
        trim: true,
        maxlength: [100, 'Name cannot be more than 100 characters']
    },
    slug: String,
    description: {
        type: String,
        required: [true, 'Please add a description'],
        maxlength: [1000, 'Description cannot be more than 1000 characters']
    },
    price: {
        type: Number,
        required: [true, 'Please add a price'],
        min: [0, 'Price must be a positive number']
    },
    discountPrice: {
        type: Number,
        default: 0,
        min: [0, 'Discount price cannot be negative']
    },
    category: {
        type: String,
        required: [true, 'Please select a category'],
        enum: [
            'eyeglasses',
            'sunglasses',
            'contact-lenses',
            'accessories',
            'prescription'
        ]
    },
    subCategory: {
        type: String,
        enum: [
            'men',
            'women',
            'kids',
            'unisex',
            'daily',
            'monthly',
            'colored',
            'toric',
            'multifocal',
            'frames',
            'lens',
            'cases',
            'cleaning'
        ]
    },
    brand: {
        type: String,
        required: [true, 'Please add a brand']
    },
    frameType: {
        type: String,
        enum: ['full-rim', 'half-rim', 'rimless', 'browline', 'aviator', 'wayfarer', 'cat-eye', 'round', 'rectangle', 'square', 'oval'],
        required: function() { 
            return this.category === 'eyeglasses' || this.category === 'sunglasses';
        }
    },
    frameMaterial: {
        type: String,
        enum: ['acetate', 'metal', 'titanium', 'plastic', 'wood', 'aluminum', 'stainless-steel', 'tr90'],
        required: function() {
            return this.category === 'eyeglasses' || this.category === 'sunglasses';
        }
    },
    lensType: {
        type: String,
        enum: ['single-vision', 'bifocal', 'progressive', 'computer', 'blue-light', 'photochromic', 'polarized', 'mirror'],
        required: function() {
            return this.category === 'eyeglasses' || this.category === 'sunglasses';
        }
    },
    colors: [{
        name: String,
        code: String,
        inStock: {
            type: Boolean,
            default: true
        }
    }],
    sizes: [{
        size: String,
        inStock: {
            type: Boolean,
            default: true
        }
    }],
    images: [{
        url: String,
        public_id: String,
        isPrimary: {
            type: Boolean,
            default: false
        }
    }],
    features: [String],
    specifications: {
        frameWidth: Number,
        lensWidth: Number,
        bridgeWidth: Number,
        templeLength: Number,
        totalWidth: Number
    },
    rating: {
        type: Number,
        min: [1, 'Rating must be at least 1'],
        max: [5, 'Rating cannot be more than 5']
    },
    numReviews: {
        type: Number,
        default: 0
    },
    reviews: [{
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true
        },
        name: {
            type: String,
            required: true
        },
        rating: {
            type: Number,
            required: true
        },
        comment: {
            type: String,
            required: true
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    inStock: {
        type: Boolean,
        default: true
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    isNewArrival: {
        type: Boolean,
        default: false
    },
    isBestSeller: {
        type: Boolean,
        default: false
    },
    isOnSale: {
        type: Boolean,
        default: false
    },
    seo: {
        title: String,
        description: String,
        keywords: [String]
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Create product slug from the name
ProductSchema.pre('save', function(next) {
    this.slug = this.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
    next();
});

// Static method to get average rating and save
ProductSchema.statics.getAverageRating = async function(productId) {
    const obj = await this.aggregate([
        {
            $match: { _id: productId }
        },
        {
            $unwind: '$reviews'
        },
        {
            $group: {
                _id: '$_id',
                averageRating: { $avg: '$reviews.rating' },
                numReviews: { $sum: 1 }
            }
        }
    ]);

    try {
        await this.model('Product').findByIdAndUpdate(productId, {
            rating: obj[0] ? obj[0].averageRating : 0,
            numReviews: obj[0] ? obj[0].numReviews : 0
        });
    } catch (err) {
        console.error(err);
    }
};

// Call getAverageRating after save
ProductSchema.post('save', function() {
    this.constructor.getAverageRating(this._id);
});

// Call getAverageRating after remove
ProductSchema.post('remove', function() {
    this.constructor.getAverageRating(this._id);
});

module.exports = mongoose.model('Product', ProductSchema);
