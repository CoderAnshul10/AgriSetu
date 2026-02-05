const express = require('express');
const router = express.Router();
const cropController = require('../controllers/cropController');
const { isAuthenticated, isFarmer } = require('../middleware/auth');
const { validateCropListing, sanitizeInput } = require('../middleware/validation');

router.use(sanitizeInput);

router.get('/', cropController.getAllCrops);
router.get('/details/:id', cropController.getCropDetails);
router.get('/my-listings', isAuthenticated, isFarmer, cropController.getMyListings);
router.get('/new', isAuthenticated, isFarmer, cropController.getNewCropForm);
router.post('/new', isAuthenticated, isFarmer, validateCropListing, cropController.createCrop);
router.get('/edit/:id', isAuthenticated, isFarmer, cropController.getEditCropForm);
router.post('/edit/:id', isAuthenticated, isFarmer, validateCropListing, cropController.updateCrop);
router.post('/delete/:id', isAuthenticated, isFarmer, cropController.deleteCrop);
router.post('/toggle/:id', isAuthenticated, isFarmer, cropController.toggleAvailability);

module.exports = router;
