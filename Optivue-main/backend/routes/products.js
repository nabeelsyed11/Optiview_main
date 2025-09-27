const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    productPhotoUpload,
    deleteProductImage,
    setPrimaryImage,
    createProductReview,
    getTopProducts
} = require('../controllers/products');

const { protect, authorize } = require('../middleware/auth');
const advancedResults = require('../middleware/advancedResults');
const Product = require('../models/Product');
const upload = require('../middleware/upload');

// Re-route into other resource routers
// router.use('/:productId/reviews', reviewRouter);

router
    .route('/')
    .get(
        advancedResults(Product, {
            path: 'user',
            select: 'name email'
        }),
        getProducts
    )
    .post(protect, authorize('admin'), createProduct);

router.get('/top', getTopProducts);

router
    .route('/:id')
    .get(getProduct)
    .put(protect, authorize('admin'), updateProduct)
    .delete(protect, authorize('admin'), deleteProduct);

router
    .route('/:id/photo')
    .put(
        protect,
        authorize('admin'),
        upload.single('image'),
        productPhotoUpload
    );

router
    .route('/:id/images/:imageId')
    .delete(protect, authorize('admin'), deleteProductImage);

router
    .route('/:id/images/primary/:imageId')
    .put(protect, authorize('admin'), setPrimaryImage);

router
    .route('/:id/reviews')
    .post(protect, createProductReview);

module.exports = router;
