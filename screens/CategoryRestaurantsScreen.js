import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors } from '../constants/Colors';
import { RestaurantService } from '../services/restaurantService';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 60) / 2; // 2 columns

export const CategoryRestaurantsScreen = ({ navigation, route }) => {
  const { categoryTitle, categoryData, categoryIcon, categorySubtitle } = route.params;
  const [sortBy, setSortBy] = useState('rating'); // rating, name, price

  const getSortedRestaurants = () => {
    const sorted = [...categoryData];
    switch (sortBy) {
      case 'rating':
        return sorted.sort((a, b) => {
          const ratingA = parseFloat(a.userRating);
          const ratingB = parseFloat(b.userRating);
          return ratingB - ratingA;
        });
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'price':
        return sorted.sort((a, b) => a.priceRange.length - b.priceRange.length);
      default:
        return sorted;
    }
  };

  const renderRestaurantCard = (restaurant) => {
    const userRating = RestaurantService.getUserRating(restaurant.userRating); // This is actually Google Maps rating
    const ratingColor = RestaurantService.getRatingColor(parseFloat(restaurant.userRating));

    return (
      <TouchableOpacity
        key={restaurant.id}
        style={styles.card}
        onPress={() => navigation.navigate('RestaurantDetail', { restaurant })}
        activeOpacity={0.9}
      >
        <Image source={restaurant.image} style={styles.cardImage} />
        
        {/* Users Rating Badge (using Google Maps data) */}
        <View style={[styles.ratingBadge, { backgroundColor: ratingColor }]}>
          <Text style={styles.ratingText}>{userRating}</Text>
          <Ionicons name="star" size={12} color={Colors.white} />
        </View>

        {/* Card Content */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.85)']}
          style={styles.cardGradient}
        >
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {restaurant.name}
            </Text>
            <Text style={styles.cardCuisine} numberOfLines={1}>
              {restaurant.cuisine}
            </Text>
            <View style={styles.cardFooter}>
              <View style={styles.locationContainer}>
                <Ionicons name="location-sharp" size={12} color={Colors.white} />
                <Text style={styles.cardLocation} numberOfLines={1}>
                  {restaurant.location.split(',')[0]}
                </Text>
              </View>
              <Text style={styles.priceRange}>{restaurant.priceRange}</Text>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const sortedRestaurants = getSortedRestaurants();

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={styles.headerIconContainer}>
              <Ionicons name={categoryIcon} size={20} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.headerTitle}>{categoryTitle}</Text>
              <Text style={styles.headerSubtitle}>
                {sortedRestaurants.length} restaurants
              </Text>
            </View>
          </View>
          <View style={{ width: 40 }} />
        </View>

        {/* Sort Options */}
        <View style={styles.sortContainer}>
          <Text style={styles.sortLabel}>Sort by:</Text>
          <View style={styles.sortButtons}>
            <TouchableOpacity
              style={[styles.sortButton, sortBy === 'rating' && styles.sortButtonActive]}
              onPress={() => setSortBy('rating')}
            >
              <Ionicons
                name="star"
                size={14}
                color={sortBy === 'rating' ? Colors.white : Colors.textSecondary}
              />
              <Text style={[styles.sortButtonText, sortBy === 'rating' && styles.sortButtonTextActive]}>
                Rating
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortButton, sortBy === 'name' && styles.sortButtonActive]}
              onPress={() => setSortBy('name')}
            >
              <Ionicons
                name="text"
                size={14}
                color={sortBy === 'name' ? Colors.white : Colors.textSecondary}
              />
              <Text style={[styles.sortButtonText, sortBy === 'name' && styles.sortButtonTextActive]}>
                Name
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortButton, sortBy === 'price' && styles.sortButtonActive]}
              onPress={() => setSortBy('price')}
            >
              <Ionicons
                name="cash"
                size={14}
                color={sortBy === 'price' ? Colors.white : Colors.textSecondary}
              />
              <Text style={[styles.sortButtonText, sortBy === 'price' && styles.sortButtonTextActive]}>
                Price
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.grid}>
            {sortedRestaurants.map((restaurant) => renderRestaurantCard(restaurant))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.lightGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  headerIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.lightGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  sortContainer: {
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sortLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  sortButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.lightGreen,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  sortButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  sortButtonTextActive: {
    color: Colors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: CARD_WIDTH,
    height: 240,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  ratingBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 16,
    gap: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
  ratingText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: 'bold',
  },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    justifyContent: 'flex-end',
  },
  cardContent: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: 3,
  },
  cardCuisine: {
    fontSize: 12,
    color: Colors.white,
    opacity: 0.9,
    marginBottom: 6,
    fontWeight: '500',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 4,
  },
  cardLocation: {
    fontSize: 11,
    color: Colors.white,
    opacity: 0.85,
    marginLeft: 3,
    flex: 1,
    fontWeight: '500',
  },
  priceRange: {
    fontSize: 12,
    color: Colors.white,
    fontWeight: 'bold',
    opacity: 0.9,
    letterSpacing: 0.5,
  },
  ratingsBreakdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
    gap: 10,
  },
  ratingItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  ratingLabel: {
    fontSize: 10,
    color: Colors.white,
    opacity: 0.9,
    fontWeight: '600',
  },
  ratingDivider: {
    width: 1,
    height: 16,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
});
