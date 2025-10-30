import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '../constants/Colors';
import restaurantScrapingService from '../services/restaurantScrapingService';

export const APITestScreen = ({ navigation }) => {
  const [restaurantQuery, setRestaurantQuery] = useState('Riche Stockholm');
  const [isLoading, setIsLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState('Unknown');
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState(null);
  const [restaurantData, setRestaurantData] = useState(null);
  const [availableRestaurants, setAvailableRestaurants] = useState([]);

  useEffect(() => {
    checkApiStatus();
    loadAvailableRestaurants();
  }, []);

  const checkApiStatus = async () => {
    const isAvailable = await restaurantScrapingService.isServerAvailable();
    setApiStatus(isAvailable ? 'Connected' : 'Disconnected');
  };

  const loadAvailableRestaurants = async () => {
    try {
      const restaurants = await restaurantScrapingService.getAvailableRestaurants();
      setAvailableRestaurants(restaurants);
    } catch (error) {
      console.error('Error loading available restaurants:', error);
    }
  };

  const scrapeRestaurant = async () => {
    setIsLoading(true);
    setError(null);
    setReviews([]);
    setRestaurantData(null);

    try {
      console.log('Scraping restaurant:', restaurantQuery);
      
      const result = await restaurantScrapingService.scrapeRestaurant(restaurantQuery);
      
      console.log('Scraping result:', result);
      
      setRestaurantData(result.restaurant);
      setReviews(result.reviews);
      Alert.alert('Success!', `Found ${result.reviews.length} reviews for ${result.restaurant.name}.`);
    } catch (error) {
      console.error('Scraping error:', error);
      setError(`Error: ${error.message}`);
      Alert.alert('Error', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const searchRestaurants = async () => {
    try {
      const results = await restaurantScrapingService.searchRestaurants(restaurantQuery);
      setAvailableRestaurants(results);
      Alert.alert('Search Complete', `Found ${results.length} restaurants matching "${restaurantQuery}"`);
    } catch (error) {
      console.error('Search error:', error);
      Alert.alert('Search Error', error.message);
    }
  };

  const renderReview = ({ item, index }) => (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <Text style={styles.reviewAuthor}>{item.author || 'Anonymous'}</Text>
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={16} color="#FFD700" />
          <Text style={styles.ratingText}>{item.rating}</Text>
        </View>
      </View>
      <Text style={styles.reviewText} numberOfLines={3}>
        {item.text || 'No review text available'}
      </Text>
      <Text style={styles.reviewDate}>{item.date || 'No date'}</Text>
    </View>
  );

  const renderRestaurant = ({ item, index }) => (
    <TouchableOpacity 
      style={styles.restaurantCard}
      onPress={() => {
        setRestaurantQuery(`${item.name} Stockholm`);
        scrapeRestaurant();
      }}
    >
      <View style={styles.restaurantInfo}>
        <Text style={styles.restaurantName}>{item.name}</Text>
        <Text style={styles.restaurantCategory}>{item.category}</Text>
        <View style={styles.restaurantStats}>
          <Ionicons name="star" size={16} color="#FFD700" />
          <Text style={styles.restaurantRating}>{item.rating}</Text>
          <Text style={styles.restaurantReviews}>({item.totalReviews} reviews)</Text>
        </View>
        <Text style={styles.restaurantAddress}>{item.address}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Restaurant Scraping API</Text>
        </View>

        {/* API Status */}
        <View style={styles.statusContainer}>
          <View style={styles.statusRow}>
            <Ionicons
              name={apiStatus === 'Connected' ? 'checkmark-circle' : 'close-circle'}
              size={24}
              color={apiStatus === 'Connected' ? '#10B981' : '#EF4444'}
            />
            <Text style={styles.statusText}>
              {apiStatus === 'Connected' ? 'Backend API Connected' : 'Backend API Disconnected'}
            </Text>
          </View>
        </View>

        {/* Restaurant Input */}
        <View style={styles.testContainer}>
          <Text style={styles.sectionTitle}>Restaurant Query</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={restaurantQuery}
              onChangeText={setRestaurantQuery}
              placeholder="Enter restaurant name and location"
              placeholderTextColor={Colors.textSecondary}
            />
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.testButton, styles.scrapeButton]}
              onPress={scrapeRestaurant}
              disabled={isLoading}
            >
              <Ionicons name="search" size={20} color={Colors.white} />
              <Text style={styles.buttonText}>Scrape Restaurant</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.testButton, styles.searchButton]}
              onPress={searchRestaurants}
              disabled={isLoading}
            >
              <Ionicons name="list" size={20} color={Colors.white} />
              <Text style={styles.buttonText}>Search Available</Text>
            </TouchableOpacity>
          </View>

          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text style={styles.loadingText}>Scraping restaurant...</Text>
            </View>
          )}

          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="warning" size={24} color="#EF4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Restaurant Data */}
          {restaurantData && (
            <View style={styles.restaurantDataContainer}>
              <Text style={styles.sectionTitle}>Restaurant Data:</Text>
              <View style={styles.restaurantDataCard}>
                <Text style={styles.restaurantDataName}>{restaurantData.name}</Text>
                <Text style={styles.restaurantDataRating}>
                  {restaurantData.rating}⭐ ({restaurantData.totalReviews} reviews)
                </Text>
                <Text style={styles.restaurantDataAddress}>{restaurantData.address}</Text>
                <Text style={styles.restaurantDataCategory}>{restaurantData.category}</Text>
                <Text style={styles.restaurantDataPhone}>{restaurantData.phone}</Text>
                <Text style={styles.restaurantDataWebsite}>{restaurantData.website}</Text>
              </View>
            </View>
          )}

          {/* Reviews */}
          {reviews.length > 0 && (
            <View style={styles.reviewsResultContainer}>
              <Text style={styles.sectionTitle}>Reviews ({reviews.length}):</Text>
              <FlatList
                data={reviews}
                renderItem={renderReview}
                keyExtractor={(item, index) => item.id || index.toString()}
                scrollEnabled={false}
              />
            </View>
          )}

          {/* Available Restaurants */}
          {availableRestaurants.length > 0 && (
            <View style={styles.availableRestaurantsContainer}>
              <Text style={styles.sectionTitle}>Available Restaurants ({availableRestaurants.length}):</Text>
              <FlatList
                data={availableRestaurants}
                renderItem={renderRestaurant}
                keyExtractor={(item, index) => item.id || index.toString()}
                scrollEnabled={false}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
  },
  statusContainer: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 12,
  },
  testContainer: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  inputContainer: {
    marginBottom: 16,
  },
  textInput: {
    backgroundColor: Colors.inputBackground,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  buttonContainer: {
    marginBottom: 12,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  scrapeButton: {
    backgroundColor: Colors.primary,
  },
  searchButton: {
    backgroundColor: Colors.secondary,
  },
  buttonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  restaurantDataContainer: {
    marginTop: 20,
  },
  restaurantDataCard: {
    backgroundColor: Colors.inputBackground,
    borderRadius: 8,
    padding: 16,
  },
  restaurantDataName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  restaurantDataRating: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  restaurantDataAddress: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  restaurantDataCategory: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  restaurantDataPhone: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  restaurantDataWebsite: {
    fontSize: 14,
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  reviewsResultContainer: {
    marginTop: 20,
  },
  reviewCard: {
    backgroundColor: Colors.inputBackground,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: Colors.text,
    marginLeft: 4,
  },
  reviewText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  availableRestaurantsContainer: {
    marginTop: 20,
  },
  restaurantCard: {
    backgroundColor: Colors.inputBackground,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  restaurantInfo: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  restaurantCategory: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  restaurantStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  restaurantRating: {
    fontSize: 14,
    color: Colors.text,
    marginLeft: 4,
  },
  restaurantReviews: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  restaurantAddress: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});