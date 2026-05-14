const { v4: uuidv4 } = require('uuid');
const propertyRepository = require('../../repositories/propertyRepository');
const { uploadToS3, optimizeImage } = require('../../utils/imageOptimizer');
const { publishEvent } = require('../../producers/propertyProducer');

const propertyController = {
  async createProperty(req, res) {
    try {
      const { title, description, price, propertyType, bedrooms, bathrooms, area, address, coordinates, amenities } = req.body;
      
      // Image optimization with WebP conversion (ASR FR-06)
      const imageUrls = [];
      if (req.files && req.files.length > 0) {
        for (const file of req.files) {
          const optimizedImage = await optimizeImage(file.path, {
            width: 1200,
            height: 800,
            format: 'webp',
            quality: 80
          });
          const imageUrl = await uploadToS3(optimizedImage, `properties/${req.user.userId}/${uuidv4()}.webp`);
          imageUrls.push(imageUrl);
        }
      }
      
      const property = await propertyRepository.create({
        id: uuidv4(),
        sellerId: req.user.userId,
        title,
        description,
        price: parseFloat(price),
        propertyType,
        bedrooms: parseInt(bedrooms),
        bathrooms: parseInt(bathrooms),
        area: parseFloat(area),
        address,
        coordinates: {
          type: 'Point',
          coordinates: [parseFloat(coordinates.lng), parseFloat(coordinates.lat)]
        },
        amenities: JSON.parse(amenities),
        images: imageUrls,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      // Publish event for search indexing
      await publishEvent('property.created', property);
      
      res.status(201).json(property);
    } catch (error) {
      console.error('Create property error:', error);
      res.status(500).json({ error: 'Failed to create property' });
    }
  },
  
  async getPropertiesNearby(req, res) {
    try {
      const { lat, lng, radius = 5, limit = 20, offset = 0 } = req.query;
      
      const properties = await propertyRepository.findNearby(
        parseFloat(lat),
        parseFloat(lng),
        parseFloat(radius),
        parseInt(limit),
        parseInt(offset)
      );
      
      res.json({
        data: properties,
        pagination: { limit, offset, total: properties.length }
      });
    } catch (error) {
      console.error('Get nearby properties error:', error);
      res.status(500).json({ error: 'Failed to fetch nearby properties' });
    }
  },

  // Add this method to get user's own properties
async getMyProperties(req, res) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    
    const result = await pool.query(
      `SELECT * FROM properties 
       WHERE seller_id = $1 
       ORDER BY created_at DESC 
       LIMIT $2 OFFSET $3`,
      [req.user.userId, limit, offset]
    );
    
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM properties WHERE seller_id = $1',
      [req.user.userId]
    );
    
    res.json({
      data: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Get my properties error:', error);
    res.status(500).json({ error: 'Failed to fetch properties' });
  }
},
  
  async getAllProperties(req, res) {
    try {
      const { page = 1, limit = 20, minPrice, maxPrice, propertyType, bedrooms, sortBy = 'createdAt' } = req.query;
      
      const filters = {
        minPrice: minPrice ? parseFloat(minPrice) : null,
        maxPrice: maxPrice ? parseFloat(maxPrice) : null,
        propertyType,
        bedrooms: bedrooms ? parseInt(bedrooms) : null
      };
      
      const { properties, total } = await propertyRepository.findAll(
        parseInt(page),
        parseInt(limit),
        filters,
        sortBy
      );
      
      res.json({
        data: properties,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Get properties error:', error);
      res.status(500).json({ error: 'Failed to fetch properties' });
    }
  },
  
  async getPropertyById(req, res) {
    try {
      const property = await propertyRepository.findById(req.params.id);
      
      if (!property) {
        return res.status(404).json({ error: 'Property not found' });
      }
      
      // Increment view count
      await propertyRepository.incrementViews(req.params.id);
      
      res.json(property);
    } catch (error) {
      console.error('Get property error:', error);
      res.status(500).json({ error: 'Failed to fetch property' });
    }
  },
  
  async updateProperty(req, res) {
    try {
      const property = await propertyRepository.findById(req.params.id);
      
      if (!property) {
        return res.status(404).json({ error: 'Property not found' });
      }
      
      if (property.sellerId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized' });
      }
      
      const updatedProperty = await propertyRepository.update(req.params.id, {
        ...req.body,
        updatedAt: new Date()
      });
      
      // Publish event for search reindexing
      await publishEvent('property.updated', updatedProperty);
      
      res.json(updatedProperty);
    } catch (error) {
      console.error('Update property error:', error);
      res.status(500).json({ error: 'Failed to update property' });
    }
  },
  
  async deleteProperty(req, res) {
    try {
      const property = await propertyRepository.findById(req.params.id);
      
      if (!property) {
        return res.status(404).json({ error: 'Property not found' });
      }
      
      if (property.sellerId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized' });
      }
      
      await propertyRepository.delete(req.params.id);
      
      // Publish event for search removal
      await publishEvent('property.deleted', { id: req.params.id });
      
      res.json({ message: 'Property deleted successfully' });
    } catch (error) {
      console.error('Delete property error:', error);
      res.status(500).json({ error: 'Failed to delete property' });
    }
  },
  
  async saveProperty(req, res) {
    try {
      await propertyRepository.saveForUser(req.user.userId, req.params.id);
      res.json({ message: 'Property saved successfully' });
    } catch (error) {
      console.error('Save property error:', error);
      res.status(500).json({ error: 'Failed to save property' });
    }
  },
  
  async unsaveProperty(req, res) {
    try {
      await propertyRepository.unsaveForUser(req.user.userId, req.params.id);
      res.json({ message: 'Property removed from saved list' });
    } catch (error) {
      console.error('Unsave property error:', error);
      res.status(500).json({ error: 'Failed to unsave property' });
    }
  }
};



module.exports = propertyController;
