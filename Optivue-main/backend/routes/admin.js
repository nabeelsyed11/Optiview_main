const express = require('express');
const router = express.Router();
const {
    getUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser,
    getDashboardStats,
    sendEmailToUsers
} = require('../controllers/admin');

const { protect, authorize } = require('../middleware/auth');

// Protect all routes with admin authorization
router.use(protect, authorize('admin'));

// User management routes
router.route('/users')
    .get(getUsers)
    .post(createUser);

router.route('/users/:id')
    .get(getUser)
    .put(updateUser)
    .delete(deleteUser);

// Dashboard and reporting routes
router.get('/dashboard-stats', getDashboardStats);
router.post('/send-email', sendEmailToUsers);

module.exports = router;
