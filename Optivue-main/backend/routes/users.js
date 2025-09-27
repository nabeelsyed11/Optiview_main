const express = require('express');
const router = express.Router();
const {
    getUserProfile,
    updateProfile,
    updatePassword,
    savePrescription,
    getUserOrders,
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    saveAddress
} = require('../controllers/users');

const { protect } = require('../middleware/auth');

// Protect all routes
router.use(protect);

// User profile routes
router.route('/me')
    .get(getUserProfile)
    .put(updateProfile);

router.put('/updatepassword', updatePassword);
router.put('/prescription', savePrescription);
router.put('/address', saveAddress);

// Orders
router.get('/orders', getUserOrders);

// Wishlist
router.route('/wishlist')
    .get(getWishlist);
    
router.route('/wishlist/:productId')
    .post(addToWishlist)
    .delete(removeFromWishlist);

module.exports = router;
