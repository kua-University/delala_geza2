const { Client } = require('@elastic/elasticsearch');

const esClient = new Client({
  node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
  maxRetries: 3,
  requestTimeout: 30000
});

async function initializeElasticsearch() {
  try {
    // Check if index exists
    const indexExists = await esClient.indices.exists({ index: 'properties' });
    
    if (!indexExists) {
      // Create index with mappings for fuzzy search and geo-spatial (ASR DB-02, DB-05)
      await esClient.indices.create({
        index: 'properties',
        body: {
          settings: {
            analysis: {
              analyzer: {
                custom_analyzer: {
                  type: 'custom',
                  tokenizer: 'standard',
                  filter: ['lowercase', 'asciifolding', 'stop']
                }
              }
            },
            number_of_shards: 3,
            number_of_replicas: 2
          },
          mappings: {
            properties: {
              id: { type: 'keyword' },
              title: {
                type: 'text',
                analyzer: 'custom_analyzer',
                fields: {
                  keyword: { type: 'keyword' },
                  autocomplete: {
                    type: 'search_as_you_type',
                    analyzer: 'custom_analyzer'
                  }
                }
              },
              description: {
                type: 'text',
                analyzer: 'custom_analyzer'
              },
              price: { type: 'float' },
              propertyType: { type: 'keyword' },
              bedrooms: { type: 'integer' },
              bathrooms: { type: 'integer' },
              area: { type: 'float' },
              address: {
                properties: {
                  street: { type: 'text', analyzer: 'custom_analyzer' },
                  city: { type: 'text', analyzer: 'custom_analyzer' },
                  district: { type: 'text', analyzer: 'custom_analyzer' },
                  full: { type: 'text', analyzer: 'custom_analyzer' }
                }
              },
              location: {
                type: 'geo_point'
              },
              amenities: { type: 'keyword' },
              images: { type: 'keyword' },
              status: { type: 'keyword' },
              sellerId: { type: 'keyword' },
              createdAt: { type: 'date' },
              updatedAt: { type: 'date' }
            }
          }
        }
      });
      
      console.log('Elasticsearch index "properties" created');
    } else {
      console.log('Elasticsearch index "properties" already exists');
    }
  } catch (error) {
    console.error('Elasticsearch initialization error:', error);
  }
}

// Sync property to Elasticsearch
async function indexProperty(property) {
  try {
    await esClient.index({
      index: 'properties',
      id: property.id,
      body: {
        ...property,
        location: property.coordinates ? {
          lat: property.coordinates.coordinates[1],
          lon: property.coordinates.coordinates[0]
        } : null,
        address: {
          ...property.address,
          full: `${property.address.street}, ${property.address.district}, ${property.address.city}`
        }
      }
    });
  } catch (error) {
    console.error('Error indexing property:', error);
  }
}

async function deletePropertyFromIndex(propertyId) {
  try {
    await esClient.delete({
      index: 'properties',
      id: propertyId
    });
  } catch (error) {
    console.error('Error deleting property from index:', error);
  }
}

module.exports = {
  esClient,
  initializeElasticsearch,
  indexProperty,
  deletePropertyFromIndex
};