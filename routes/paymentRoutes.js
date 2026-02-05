const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { isAuthenticated, isBuyer } = require('../middleware/auth');

router.get('/checkout/:orderId', isAuthenticated, isBuyer, paymentController.getCheckout);
router.post('/verify', paymentController.verifyPayment);
router.get('/success/:orderId', isAuthenticated, paymentController.paymentSuccess);
router.get('/failure/:orderId', isAuthenticated, paymentController.paymentFailure);

module.exports = router;
