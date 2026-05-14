const express = require('express');
const router = express.Router();
const multer = require('multer');
const propertyController = require('../../../services/property-service/propertyController');
const { authenticate, authorize } = require('../../../middleware/auth');

const upload = multer({ dest: 'uploads/' });

// Public routes
router.get('/', propertyController.getAllProperties);
router.get('/nearby', propertyController.getPropertiesNearby);
router.get('/:id', propertyController.getPropertyById);

// Protected routes
router.post('/', authenticate, authorize(['seller', 'admin']), upload.array('images', 10), propertyController.createProperty);
router.put('/:id', authenticate, authorize(['seller', 'admin']), propertyController.updateProperty);
router.delete('/:id', authenticate, authorize(['seller', 'admin']), propertyController.deleteProperty);
router.post('/:id/save', authenticate, authorize(['renter', 'buyer']), propertyController.saveProperty);
router.delete('/:id/save', authenticate, authorize(['renter', 'buyer']), propertyController.unsaveProperty);
// Add this line after the other routes
router.get('/my-properties', authenticate, authorize(['seller']), propertyController.getMyProperties);

module.exports = router;