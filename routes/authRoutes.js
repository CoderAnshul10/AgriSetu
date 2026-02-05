const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isAuthenticated, isNotAuthenticated } = require('../middleware/auth');
const { validateRegistration, validateLogin, sanitizeInput } = require('../middleware/validation');

router.use(sanitizeInput);

// Login routes
router.get('/login', isNotAuthenticated, authController.getLogin);
router.post('/login', isNotAuthenticated, validateLogin, authController.postLogin);

// Registration routes
router.get('/register', isNotAuthenticated, authController.getRegister);
router.post('/register', isNotAuthenticated, validateRegistration, authController.postRegister);

// Logout route
router.get('/logout', authController.logout);

// Profile routes (protected)
router.get('/profile', isAuthenticated, authController.getProfile);
router.post('/profile', isAuthenticated, authController.updateProfile);

module.exports = router;
