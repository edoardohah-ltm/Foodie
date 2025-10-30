// Botasaurus API Test Service
// This service handles testing the Botasaurus API for fetching Google Maps reviews

const BOTASAURUS_API_BASES = [
  'http://172.20.10.3:8000',  // Your computer's IP address
  'http://localhost:8000',     // Fallback for web/emulator
];

class BotasaurusTestService {
  /**
   * Check if the Botasaurus API server is available
   * @returns {Promise<boolean>} True if server is available
   */
  async isServerAvailable() {
    for (const baseUrl of BOTASAURUS_API_BASES) {
      try {
        const response = await fetch(`${baseUrl}/`);
        if (response.ok) {
          console.log(`Botasaurus server found at: ${baseUrl}`);
          return true;
        }
      } catch (error) {
        console.log(`Botasaurus server not available at ${baseUrl}:`, error.message);
      }
    }
    return false;
  }

  /**
   * Get the working API base URL
   * @returns {Promise<string|null>} Working base URL or null
   */
  async getWorkingBaseUrl() {
    for (const baseUrl of BOTASAURUS_API_BASES) {
      try {
        const response = await fetch(`${baseUrl}/`);
        if (response.ok) {
          return baseUrl;
        }
      } catch (error) {
        // Continue to next URL
      }
    }
    return null;
  }

  /**
   * Test direct GET request to get existing task results
   * @param {string} query - Restaurant search query
   * @returns {Promise<Object>} API response
   */
  async testDirectAPI(query) {
    const baseUrl = await this.getWorkingBaseUrl();
    if (!baseUrl) {
      return {
        success: false,
        status: 0,
        data: null,
        error: 'No working Botasaurus server found'
      };
    }

    try {
      // Get existing tasks to see what data is available
      const response = await fetch(`${baseUrl}/tasks`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return {
        success: response.ok,
        status: response.status,
        data: data,
        error: response.ok ? null : `HTTP ${response.status}: ${data.message || 'Unknown error'}`
      };
    } catch (error) {
      return {
        success: false,
        status: 0,
        data: null,
        error: `Network error: ${error.message}`
      };
    }
  }

  /**
   * Test POST request - get existing task results
   * @param {string} query - Restaurant search query
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} API response
   */
  async testPostAPI(query, options = {}) {
    const baseUrl = await this.getWorkingBaseUrl();
    if (!baseUrl) {
      return {
        success: false,
        status: 0,
        data: null,
        error: 'No working Botasaurus server found'
      };
    }

    try {
      // Get existing tasks to see what data is available
      const response = await fetch(`${baseUrl}/tasks`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return {
        success: response.ok,
        status: response.status,
        data: data,
        error: response.ok ? null : `HTTP ${response.status}: ${data.message || 'Unknown error'}`
      };
    } catch (error) {
      return {
        success: false,
        status: 0,
        data: null,
        error: `Network error: ${error.message}`
      };
    }
  }

  /**
   * Extract reviews from API response, filtered by restaurant name
   * @param {Object} responseData - API response data
   * @param {string} restaurantQuery - Restaurant name to filter by
   * @returns {Array} Array of reviews
   */
  extractReviews(responseData, restaurantQuery = '') {
    if (!responseData || !responseData.results) {
      return [];
    }

    // Look for Google Maps scraper tasks
    const googleMapsTasks = responseData.results.filter(task => 
      task.scraper_name === 'google_maps_scraper' && 
      task.status === 'completed' &&
      task.result
    );

    if (googleMapsTasks.length === 0) {
      return [];
    }

    // Get reviews from the first completed task
    const task = googleMapsTasks[0];
    const reviews = [];

    // The reviews are stored in task.result[0], task.result[1], etc.
    if (task.result) {
      Object.keys(task.result).forEach(key => {
        const result = task.result[key];
        
        // Filter by restaurant name if query is provided
        const restaurantName = result.name?.toLowerCase() || '';
        const queryLower = restaurantQuery.toLowerCase();
        
        // If no query provided, or if restaurant name matches query, include reviews
        if (!restaurantQuery || restaurantName.includes(queryLower) || queryLower.includes(restaurantName)) {
          if (result.featured_reviews && Array.isArray(result.featured_reviews)) {
            reviews.push(...result.featured_reviews);
          }
          if (result.detailed_reviews && Array.isArray(result.detailed_reviews)) {
            reviews.push(...result.detailed_reviews);
          }
        }
      });
    }

    return reviews;
  }

  /**
   * Test both GET and POST methods
   * @param {string} query - Restaurant search query
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Combined test results
   */
  async testBothMethods(query, options = {}) {
    const results = {
      serverAvailable: false,
      getMethod: null,
      postMethod: null,
      reviews: []
    };

    // Check server availability
    results.serverAvailable = await this.isServerAvailable();

    if (!results.serverAvailable) {
      return results;
    }

    // Test GET method
    results.getMethod = await this.testDirectAPI(query);

    // Test POST method
    results.postMethod = await this.testPostAPI(query, options);

    // Extract reviews from the most successful method
    if (results.postMethod.success && results.postMethod.data) {
      console.log('Extracting reviews from POST method data...');
      results.reviews = this.extractReviews(results.postMethod.data, query);
      console.log('POST method extracted reviews:', results.reviews.length);
    } else if (results.getMethod.success && results.getMethod.data) {
      console.log('Extracting reviews from GET method data...');
      results.reviews = this.extractReviews(results.getMethod.data, query);
      console.log('GET method extracted reviews:', results.reviews.length);
    }

    return results;
  }
}

export default new BotasaurusTestService();
