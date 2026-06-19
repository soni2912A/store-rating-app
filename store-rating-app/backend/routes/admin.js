const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  getDashboard, getUsers, getUserById, createUser, getStores, createStore
} = require('../controllers/adminController');

router.use(authenticate, authorize('system_admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.post('/users', createUser);
router.get('/stores', getStores);
router.post('/stores', createStore);

module.exports = router;
