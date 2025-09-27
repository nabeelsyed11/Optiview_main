const express = require('express');
const router = express.Router();
const {
    createOrder,
    getOrderById,
    updateOrderToPaid,
    updateOrderToDelivered,
    getMyOrders,
    getOrders,
    updateOrderStatus,
    getMonthlyIncome
} = require('../controllers/orders');

const { protect, authorize } = require('../middleware/auth');

// Protect all routes with authentication
router.use(protect);

router.route('/')
    .post(createOrder)
    .get(authorize('admin'), getOrders);

router.route('/myorders').get(getMyOrders);
router.route('/income').get(authorize('admin'), getMonthlyIncome);

router.route('/:id')
    .get(getOrderById);

router.route('/:id/pay').put(updateOrderToPaid);
router.route('/:id/deliver').put(authorize('admin'), updateOrderToDelivered);
router.route('/:id/status').put(authorize('admin'), updateOrderStatus);

module.exports = router;
