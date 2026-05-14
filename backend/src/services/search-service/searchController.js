const { esClient } = require('../../config/elasticsearch');

const searchController = {
  async searchProperties(req, res) {
    try {
      const {
        q,
        lat,
        lng,
        radius = 5,
        minPrice,
        maxPrice,
        propertyType,
        bedrooms,
        bathrooms,
        sortBy = '_score',
        page = 1,
        limit = 20
      } = req.query;
      
      const must = [];
      const filter = [];
      
      // Fuzzy text search (ASR DB-05)
      if (q) {
        must.push({
          multi_match: {
            query: q,
            fields: ['title^3', 'description', 'address.street', 'address.city'],
            fuzziness: 'AUTO',
            operator: 'and'
          }
        });
      }
      
      // Geo-spatial filter (ASR DB-02)
      if (lat && lng) {
        filter.push({
          geo_distance: {
            distance: `${radius}km`,
            'location': {
              lat: parseFloat(lat),
              lon: parseFloat(lng)
            }
          }
        });
      }
      
      // Price range
      if (minPrice || maxPrice) {
        const range = {};
        if (minPrice) range.gte = parseFloat(minPrice);
        if (maxPrice) range.lte = parseFloat(maxPrice);
        filter.push({ range: { price: range } });
      }
      
      // Property type
      if (propertyType) {
        filter.push({ term: { propertyType: propertyType } });
      }
      
      // Bedrooms
      if (bedrooms) {
        filter.push({ term: { bedrooms: parseInt(bedrooms) } });
      }
      
      // Bathrooms
      if (bathrooms) {
        filter.push({ term: { bathrooms: parseInt(bathrooms) } });
      }
      
      const searchBody = {
        from: (page - 1) * limit,
        size: parseInt(limit),
        query: {
          bool: {
            must: must.length ? must : [{ match_all: {} }],
            filter: filter
          }
        },
        sort: this.getSortClause(sortBy, lat, lng)
      };
      
      const result = await esClient.search({
        index: 'properties',
        body: searchBody
      });
      
      res.json({
        data: result.hits.hits.map(hit => ({
          id: hit._id,
          score: hit._score,
          ...hit._source
        })),
        total: result.hits.total.value,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(result.hits.total.value / limit)
        }
      });
    } catch (error) {
      console.error('Search error:', error);
      res.status(500).json({ error: 'Search failed' });
    }
  },
  
  getSortClause(sortBy, lat, lng) {
    switch (sortBy) {
      case 'price_asc':
        return [{ price: { order: 'asc' } }];
      case 'price_desc':
        return [{ price: { order: 'desc' } }];
      case 'date_desc':
        return [{ createdAt: { order: 'desc' } }];
      case 'distance':
        if (lat && lng) {
          return [{
            _geo_distance: {
              location: {
                lat: parseFloat(lat),
                lon: parseFloat(lng)
              },
              order: 'asc',
              unit: 'km',
              distance_type: 'arc'
            }
          }];
        }
        return ['_score'];
      default:
        return ['_score'];
    }
  },
  
  async autocomplete(req, res) {
    try {
      const { q, size = 10 } = req.query;
      
      const result = await esClient.search({
        index: 'properties',
        body: {
          size: parseInt(size),
          query: {
            match_phrase_prefix: {
              title: {
                query: q,
                slop: 2
              }
            }
          },
          _source: ['id', 'title', 'address.city']
        }
      });
      
      res.json({
        suggestions: result.hits.hits.map(hit => ({
          id: hit._id,
          title: hit._source.title,
          city: hit._source.address.city
        }))
      });
    } catch (error) {
      console.error('Autocomplete error:', error);
      res.status(500).json({ error: 'Autocomplete failed' });
    }
  }
};

module.exports = searchController;