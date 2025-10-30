import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  TextInput,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors } from '../constants/Colors';
import { RestaurantService } from '../services/restaurantService';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.72;
const CARD_MARGIN = 10;

export const ExploreScreen = ({ navigation }) => {
  const [topRestaurants, setTopRestaurants] = useState([]);
  const [newRestaurants, setNewRestaurants] = useState([]);
  const [italianRestaurants, setItalianRestaurants] = useState([]);
  const [brunchRestaurants, setBrunchRestaurants] = useState([]);
  const [exploreAllRestaurants, setExploreAllRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('Stockholm');
  const [showCityPicker, setShowCityPicker] = useState(false);

  const cities = ['Stockholm', 'Gothenburg', 'Malmö', 'Uppsala'];

  useEffect(() => {
    loadRestaurants();
  }, [selectedCity]);

  const loadRestaurants = async () => {
    try {
      setLoading(true);
      const result = await RestaurantService.getStockholmRestaurants();
      
      if (result.success) {
        // Get all restaurants
        const allRestaurants = [
          ...(result.data.topRestaurants || []),
          ...(result.data.newRestaurants || []),
          ...(result.data.italian || []),
          ...(result.data.brunch || []),
          ...(result.data.exploreAll || [])
        ];

        // Use restaurants directly without AI processing
        setTopRestaurants(result.data.topRestaurants || []);
        setNewRestaurants(result.data.newRestaurants || []);
        setItalianRestaurants(result.data.italian || []);
        setBrunchRestaurants(result.data.brunch || []);

        // Ensure unique keys for Explore list
        const rawExplore = result.data.exploreAll || [];
        const seenIds = new Set();
        const exploreUnique = rawExplore.map((item) => {
          let id = item.id || `${item.name}-${Math.random().toString(36).slice(2,6)}`;
          if (seenIds.has(id)) {
            id = `${id}-${Math.random().toString(36).slice(2,4)}`;
          }
          seenIds.add(id);
          return { ...item, id };
        });
        setExploreAllRestaurants(exploreUnique);
      }
    } catch (error) {
      // Handle error silently in production
    } finally {
      setLoading(false);
    }
  };

  const getTotalRestaurants = () => {
    return topRestaurants.length + newRestaurants.length + 
           italianRestaurants.length + brunchRestaurants.length;
  };

  const renderRestaurantCard = (restaurant) => {
    const userRating = RestaurantService.getUserRating(restaurant.userRating); // This is actually Google Maps rating

    return (
      <TouchableOpacity
        key={restaurant.id}
        style={styles.card}
        onPress={() => navigation.navigate('RestaurantDetail', { restaurant })}
        activeOpacity={0.9}
      >
        <Image source={restaurant.image} style={styles.cardImage} />
        
        {/* Users Rating Badge (using Google Maps data) */}
        <View style={[styles.ratingBadge, { backgroundColor: '#4CAF50' }]}>
          <Text style={styles.ratingText}>{userRating}</Text>
          <Ionicons name="star" size={14} color={Colors.white} />
        </View>

        {/* Card Content */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.9)']}
          style={styles.cardGradient}
        >
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {restaurant.name}
            </Text>
            <View style={styles.cuisineRow}>
              <Text style={styles.cardCuisine} numberOfLines={1}>
                {restaurant.cuisine}
              </Text>
              <Text style={styles.priceRange}>{restaurant.priceRange}</Text>
            </View>
            <View style={styles.cardFooter}>
              <View style={styles.locationContainer}>
                <Ionicons name="location-sharp" size={14} color={Colors.white} />
                <Text style={styles.cardLocation} numberOfLines={1}>
                  {restaurant.location.split(',')[0]}
                </Text>
              </View>
              <View style={styles.reviewsContainer}>
                <Ionicons name="chatbubble-ellipses" size={13} color={Colors.white} />
                <Text style={styles.reviewsText}>{restaurant.reviews} reviews</Text>
              </View>
            </View>

            {/* AI Summary Preview - Only show if loaded from Google */}
            {restaurant.aiSummary && restaurant.aiDataLoaded && (
              <View style={styles.aiSummaryPreview}>
                <Text style={styles.aiSummaryText} numberOfLines={2}>
                  {restaurant.aiSummary}
                </Text>
              </View>
            )}
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const renderSection = (title, data, icon = 'restaurant', subtitle = '') => {
    if (!data || data.length === 0) return null;

    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleContainer}>
            <View style={styles.sectionIconContainer}>
              <Ionicons name={icon} size={20} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.sectionTitle}>{title}</Text>
              {subtitle ? (
                <Text style={styles.sectionSubtitle}>{subtitle}</Text>
              ) : null}
            </View>
          </View>
          <TouchableOpacity 
            style={styles.seeAllButton}
            onPress={() => navigation.navigate('CategoryRestaurants', {
              categoryTitle: title,
              categoryData: data,
              categoryIcon: icon,
              categorySubtitle: subtitle,
            })}
          >
            <Text style={styles.seeAllText}>See all</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sectionContent}
          decelerationRate="fast"
          snapToInterval={CARD_WIDTH + CARD_MARGIN * 2}
          snapToAlignment="start"
        >
          {data.map((restaurant) => renderRestaurantCard(restaurant))}
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" translucent={false} />
      <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }} edges={['top']}>
        <View style={styles.container}>
        
        {/* Enhanced Header */}
        <View style={styles.headerContainer}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Discover</Text>
            <TouchableOpacity 
              style={styles.locationButton}
              onPress={() => setShowCityPicker(!showCityPicker)}
            >
              <Ionicons name="location" size={15} color={Colors.primary} />
              <Text style={styles.locationText}>{selectedCity}, Sweden</Text>
              <Ionicons name="chevron-down" size={14} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity 
            style={styles.refreshButton}
            onPress={loadRestaurants}
          >
            <Ionicons name="refresh" size={16} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color={Colors.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search restaurants, cuisines..."
              placeholderTextColor={Colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color={Colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>


        {/* City Picker Dropdown */}
        {showCityPicker && (
          <View style={styles.cityPicker}>
            {cities.map((city) => (
              <TouchableOpacity
                key={city}
                style={[
                  styles.cityOption,
                  selectedCity === city && styles.cityOptionSelected
                ]}
                onPress={() => {
                  setSelectedCity(city);
                  setShowCityPicker(false);
                }}
              >
                <Text style={[
                  styles.cityOptionText,
                  selectedCity === city && styles.cityOptionTextSelected
                ]}>
                  {city}
                </Text>
                {selectedCity === city && (
                  <Ionicons name="checkmark" size={20} color={Colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Content */}
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Finding great restaurants...</Text>
          </View>
        ) : (
          <>
            {/* Sections */}
            {renderSection('Top Rated', topRestaurants, 'trophy-outline', `${topRestaurants.length} restaurants`)}
            {renderSection('New & Trending', newRestaurants, 'trending-up-outline', 'Recently opened')}
            {renderSection('Italian Cuisine', italianRestaurants, 'pizza-outline', 'Authentic Italian')}
            {renderSection('Perfect for Brunch', brunchRestaurants, 'cafe-outline', 'Breakfast & brunch spots')}
            {renderSection('Explore', exploreAllRestaurants, 'restaurant-outline', `${exploreAllRestaurants.length} places`)}

            {/* Bottom padding for tab bar */}
            <View style={styles.bottomPadding} />
          </>
        )}
        </ScrollView>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerContainer: {
    backgroundColor: '#FFFFFF',
    paddingTop: 0,
    paddingBottom: 12,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  greeting: {
    fontSize: 26,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.lightGreen,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  locationText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 3,
    marginRight: 3,
  },
  logoImage: {
    width: 45,
    height: 45,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.lightGreen,
    marginHorizontal: 20,
    borderRadius: 14,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 1,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  cityPicker: {
    position: 'absolute',
    top: 80,
    left: 20,
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingVertical: 8,
    minWidth: 180,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    zIndex: 1000,
  },
  cityOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  cityOptionSelected: {
    backgroundColor: Colors.lightGreen,
  },
  cityOptionText: {
    fontSize: 15,
    color: Colors.text,
    fontWeight: '500',
  },
  cityOptionTextSelected: {
    color: Colors.primary,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
  },
  loadingContainer: {
    paddingVertical: 100,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.lightGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: Colors.lightGreen,
    borderRadius: 20,
  },
  seeAllText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
    marginRight: 4,
  },
  sectionContent: {
    paddingLeft: 16,
    paddingRight: 4,
  },
  card: {
    width: CARD_WIDTH,
    height: 360,
    marginHorizontal: CARD_MARGIN,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  ratingBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 24,
    gap: 6,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  ratingText: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: 'bold',
  },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '65%',
    justifyContent: 'flex-end',
  },
  cardContent: {
    padding: 18,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  cuisineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardCuisine: {
    fontSize: 14,
    color: Colors.white,
    opacity: 0.9,
    fontWeight: '500',
    flex: 1,
  },
  priceRange: {
    fontSize: 15,
    color: Colors.white,
    fontWeight: 'bold',
    opacity: 0.9,
    letterSpacing: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  cardLocation: {
    fontSize: 13,
    color: Colors.white,
    opacity: 0.85,
    marginLeft: 5,
    flex: 1,
    fontWeight: '500',
  },
  reviewsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewsText: {
    fontSize: 12,
    color: Colors.white,
    opacity: 0.85,
    marginLeft: 5,
    fontWeight: '500',
  },
  ratingsBreakdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 16,
  },
  ratingItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ratingLabel: {
    fontSize: 12,
    color: Colors.white,
    opacity: 0.9,
    fontWeight: '600',
  },
  ratingDivider: {
    width: 1.5,
    height: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  bottomPadding: {
    height: 120,
  },
  refreshButton: {
    backgroundColor: '#E8F5E8',
    padding: 8,
    borderRadius: 16,
  },
  aiSummaryPreview: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
  },
  aiSummaryText: {
    fontSize: 11,
    color: Colors.white,
    lineHeight: 14,
    opacity: 0.9,
  },
});
