// Backend API Server for Live Restaurant Scraping
import express from 'express';
import cors from 'cors';
import Api from 'botasaurus-desktop-api';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Botasaurus API
const botasaurusApi = new Api({ createResponseFiles: false });

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Restaurant Scraping API is running' });
});

// Scrape restaurant reviews endpoint
app.post('/scrape-restaurant', async (req, res) => {
  try {
    const { restaurantName, location = 'Stockholm', maxReviews = 20 } = req.body;
    
    if (!restaurantName) {
      return res.status(400).json({ 
        error: 'Restaurant name is required' 
      });
    }

    console.log(`Scraping reviews for: ${restaurantName} in ${location}`);

    // Create scraping task
    const data = {
      queries: [`${restaurantName} ${location}`],
      country: null,
      business_type: 'restaurant',
      max_cities: null,
      randomize_cities: false,
      api_key: '',
      enable_reviews_extraction: true,
      max_reviews: maxReviews,
      reviews_sort: 'newest',
      reviews_query: '',
      lang: 'en',
      max_results: 1,
      coordinates: '',
      zoom_level: 14,
    };

    // Create sync task
    const taskResponse = await botasaurusApi.createSyncTask({ 
      data, 
      scraperName: 'google_maps_scraper' 
    });

    const task = taskResponse[0];
    
    if (task.status !== 'completed') {
      return res.status(500).json({ 
        error: 'Scraping task failed to complete' 
      });
    }

    // Get task results
    const results = await botasaurusApi.getTaskResults({ taskId: task.id });
    
    if (!results.results || results.results.length === 0) {
      return res.status(404).json({ 
        error: 'No restaurant found with that name' 
      });
    }

    const restaurant = results.results[0];
    
    // Clean up task
    await botasaurusApi.deleteTask(task.id);

    // Format response for React Native
    const response = {
      success: true,
      restaurant: {
        id: restaurant.place_id,
        name: restaurant.name,
        rating: restaurant.rating,
        totalReviews: restaurant.reviews,
        address: restaurant.address,
        phone: restaurant.phone,
        website: restaurant.website,
        category: restaurant.main_category,
        priceRange: restaurant.price_range,
        description: restaurant.description,
        image: restaurant.featured_image,
        coordinates: restaurant.coordinates,
        status: restaurant.status,
        hours: restaurant.hours,
        competitors: restaurant.competitors?.map(comp => ({
          name: comp.name,
          rating: comp.rating,
          reviews: comp.reviews,
          category: comp.main_category
        })) || []
      },
      reviews: [
        ...(restaurant.featured_reviews || []).map(review => ({
          id: review.review_id || Math.random().toString(),
          author: review.name, // Fixed: was review.author
          rating: review.rating,
          text: review.review_text, // Fixed: was review.text
          date: review.published_at, // Fixed: was review.date
          helpful: review.total_number_of_reviews_by_reviewer || 0,
          type: 'featured',
          photos: review.review_photos || [],
          ownerResponse: review.response_from_owner_text
        })),
        ...(restaurant.detailed_reviews || []).map(review => ({
          id: review.review_id || Math.random().toString(),
          author: review.name, // Fixed: was review.author
          rating: review.rating,
          text: review.review_text, // Fixed: was review.text
          date: review.published_at, // Fixed: was review.date
          helpful: review.total_number_of_reviews_by_reviewer || 0,
          type: 'detailed',
          photos: review.review_photos || [],
          ownerResponse: review.response_from_owner_text
        }))
      ],
      scrapedAt: new Date().toISOString()
    };

    res.json(response);

  } catch (error) {
    console.error('Scraping error:', error);
    res.status(500).json({ 
      error: 'Failed to scrape restaurant reviews',
      details: error.message 
    });
  }
});

// Get available restaurants (from existing tasks)
app.get('/restaurants', async (req, res) => {
  try {
    const tasks = await botasaurusApi.getTasks();
    
    const restaurants = [];
    
    for (const task of tasks.results || []) {
      if (task.status === 'completed' && task.result) {
        for (const result of task.result) {
          restaurants.push({
            id: result.place_id,
            name: result.name,
            rating: result.rating,
            totalReviews: result.reviews,
            address: result.address,
            category: result.main_category,
            scrapedAt: task.finished_at
          });
        }
      }
    }

    res.json({
      success: true,
      restaurants: restaurants,
      count: restaurants.length
    });

  } catch (error) {
    console.error('Error getting restaurants:', error);
    res.status(500).json({ 
      error: 'Failed to get restaurants',
      details: error.message 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Restaurant Scraping API running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🍽️  Scrape restaurant: POST http://localhost:${PORT}/scrape-restaurant`);
  console.log(`📋 Get restaurants: GET http://localhost:${PORT}/restaurants`);
});
