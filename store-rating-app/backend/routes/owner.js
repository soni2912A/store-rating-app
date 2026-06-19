const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { getMyStoreDashboard } = require('../controllers/ownerController');

router.get('/dashboard', authenticate, authorize('store_owner'), getMyStoreDashboard);

module.exports = router;
