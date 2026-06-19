const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { getStores, submitRating } = require('../controllers/storeController');

router.get('/', authenticate, authorize('normal_user'), getStores);
router.post('/rate', authenticate, authorize('normal_user'), submitRating);

module.exports = router;
