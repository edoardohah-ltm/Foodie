// React Native service for restaurant scraping
// This service connects to our backend API server

const BACKEND_API_URL = 'http://172.20.10.3:3001'; // Your computer's IP address

class RestaurantScrapingService {
  /**
   * Check if the backend API server is available
   * @returns {Promise<boolean>} True if server is available
   */
  async isServerAvailable() {
    try {
      const response = await fetch(`${BACKEND_API_URL}/health`);
      return response.ok;
    } catch (error) {
      console.log('Backend server not available:', error.message);
      return false;
    }
  }

  /**
   * Scrape reviews for a restaurant
   * @param {string} restaurantName - Name of the restaurant
   * @param {string} location - Location (default: 'Stockholm')
   * @param {number} maxReviews - Maximum number of reviews to fetch (default: 20)
   * @returns {Promise<Object>} Restaurant data with reviews
   */
  async scrapeRestaurant(restaurantName, location = 'Stockholm', maxReviews = 20) {
    try {
      console.log(`Scraping reviews for: ${restaurantName} in ${location}`);
      
      const response = await fetch(`${BACKEND_API_URL}/scrape-restaurant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          restaurantName,
          location,
          maxReviews
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to scrape restaurant');
      }

      console.log(`✅ Successfully scraped ${data.restaurant.name}`);
      console.log(`Found ${data.reviews.length} reviews`);
      
      return data;
    } catch (error) {
      console.error('Error scraping restaurant:', error);
      throw error;
    }
  }

  /**
   * Get available restaurants from existing scraped data
   * @returns {Promise<Array>} Array of available restaurants
   */
  async getAvailableRestaurants() {
    try {
      const response = await fetch(`${BACKEND_API_URL}/restaurants`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get restaurants');
      }

      return data.restaurants || [];
    } catch (error) {
      console.error('Error getting restaurants:', error);
      throw error;
    }
  }

  /**
   * Search for restaurants by name
   * @param {string} query - Search query
   * @returns {Promise<Array>} Array of matching restaurants
   */
  async searchRestaurants(query) {
    try {
      const restaurants = await this.getAvailableRestaurants();
      
      if (!query.trim()) {
        return restaurants;
      }

      const queryLower = query.toLowerCase();
      return restaurants.filter(restaurant => 
        restaurant.name.toLowerCase().includes(queryLower) ||
        restaurant.category?.toLowerCase().includes(queryLower) ||
        restaurant.address?.toLowerCase().includes(queryLower)
      );
    } catch (error) {
      console.error('Error searching restaurants:', error);
      throw error;
    }
  }

  /**
   * Get restaurant reviews (scrape if not available)
   * @param {string} restaurantName - Name of the restaurant
   * @param {string} location - Location
   * @returns {Promise<Object>} Restaurant with reviews
   */
  async getRestaurantReviews(restaurantName, location = 'Stockholm') {
    try {
      // First try to get from available restaurants
      const availableRestaurants = await this.getAvailableRestaurants();
      const existingRestaurant = availableRestaurants.find(restaurant => 
        restaurant.name.toLowerCase().includes(restaurantName.toLowerCase())
      );

      if (existingRestaurant) {
        console.log(`Found existing restaurant: ${existingRestaurant.name}`);
        // For existing restaurants, we'd need to scrape again to get reviews
        // since the available restaurants endpoint doesn't include reviews
      }

      // Scrape the restaurant to get fresh reviews
      return await this.scrapeRestaurant(restaurantName, location);
    } catch (error) {
      console.error('Error getting restaurant reviews:', error);
      throw error;
    }
  }
}

export default new RestaurantScrapingService();
