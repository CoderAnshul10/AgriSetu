const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { isAuthenticated, isBuyer, isFarmer } = require('../middleware/auth');
const { validateOrder, sanitizeInput } = require('../middleware/validation');

router.use(sanitizeInput);

router.get('/', isAuthenticated, isBuyer, orderController.getBuyerOrders);
router.get('/new/:cropId', isAuthenticated, isBuyer, orderController.getOrderForm);
router.post('/new/:cropId', isAuthenticated, isBuyer, validateOrder, orderController.createOrder);
router.post('/cancel/:id', isAuthenticated, isBuyer, orderController.cancelOrder);
router.get('/received', isAuthenticated, isFarmer, orderController.getFarmerOrders);
router.post('/complete/:id', isAuthenticated, isFarmer, orderController.markAsCompleted);
router.get('/:id', isAuthenticated, orderController.getOrderDetails);

module.exports = router;
