import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Dimensions,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '../constants/Colors';


export const ReviewsScreen = ({ navigation, route }) => {
  const { restaurant } = route.params || {};
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredReviews, setFilteredReviews] = useState([]);

  // Fallback restaurant object if none provided
  const safeRestaurant = restaurant || {
    name: 'Unknown Restaurant',
    location: 'Stockholm, Sweden',
    image: require('../assets/Food1.jpg')
  };

  useEffect(() => {
    loadReviews();
  }, []);

  useEffect(() => {
    filterReviews();
  }, [searchQuery, reviews]);

  const loadReviews = async () => {
    try {
      setLoading(true);
      
      // Check if restaurant has Google Maps reviews
      if (restaurant && restaurant.googleMapsReviews && restaurant.googleMapsReviews.length > 0) {
        console.log(`Loading ${restaurant.googleMapsReviews.length} Google Maps reviews for ${restaurant.name}`);
        setReviews(restaurant.googleMapsReviews);
      } else {
        console.log(`No Google Maps reviews available for ${restaurant?.name || 'restaurant'}`);
        setReviews([]);
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };


  const filterReviews = () => {
    if (!searchQuery.trim()) {
      setFilteredReviews(reviews);
      return;
    }

    const filtered = reviews.filter(review =>
      review.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.author.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredReviews(filtered);
  };

  const handleRefresh = async () => {
    await loadReviews();
  };

  const highlightKeywords = (text) => {
    const keywords = [
      'fantastisk', 'utomordentlig', 'perfekt', 'bästa', 'excellent', 'amazing', 'outstanding',
      'bra', 'bra kvalitet', 'gott', 'delicious', 'tasty', 'wonderful', 'great',
      'trevlig', 'vänlig', 'friendly', 'professional', 'excellent service',
      'rekommenderar', 'recommend', 'kommer tillbaka', 'will return',
      'dyrt', 'expensive', 'pricey', 'kostar', 'cost',
      'långsam', 'slow', 'vänta', 'wait', 'service',
      'dålig', 'bad', 'terrible', 'awful', 'disappointing',
      'atmosfär', 'atmosphere', 'miljö', 'environment', 'stämning'
    ];

    let highlightedText = text;
    keywords.forEach(keyword => {
      const regex = new RegExp(`(${keyword})`, 'gi');
      highlightedText = highlightedText.replace(regex, '**$1**');
    });

    return highlightedText;
  };

  const renderStarRating = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? 'star' : 'star-outline'}
          size={14}
          color={i <= rating ? '#FFD700' : '#CCCCCC'}
        />
      );
    }
    return stars;
  };

  const renderReview = (review, index) => {
    const highlightedText = highlightKeywords(review.text);
    const parts = highlightedText.split(/(\*\*.*?\*\*)/);

    return (
      <View key={index} style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
          <View style={styles.authorInfo}>
            <View style={styles.authorAvatar}>
              <Text style={styles.authorInitial}>
                {review.author.charAt(0)}
              </Text>
            </View>
            <View style={styles.authorDetails}>
              <Text style={styles.authorName}>{review.author}</Text>
              <Text style={styles.reviewDate}>{review.date}</Text>
            </View>
          </View>
          <View style={styles.ratingContainer}>
            {renderStarRating(review.rating)}
          </View>
        </View>
        
        <View style={styles.reviewContent}>
          <Text style={styles.reviewText}>
            {parts.map((part, partIndex) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                const keyword = part.slice(2, -2);
                return (
                  <Text key={partIndex} style={styles.highlightedKeyword}>
                    {keyword}
                  </Text>
                );
              }
              return part;
            })}
          </Text>
        </View>
        
        <View style={styles.reviewFooter}>
          <Ionicons name="logo-google" size={12} color={Colors.primary} />
          <Text style={styles.reviewSource}>{review.source}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reviews</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={handleRefresh}
          disabled={loading}
        >
          <Ionicons 
            name="refresh" 
            size={24} 
            color={loading ? Colors.textSecondary : Colors.primary} 
          />
        </TouchableOpacity>
      </View>

      <View style={styles.restaurantInfo}>
        <Image source={safeRestaurant.image} style={styles.restaurantImage} />
        <View style={styles.restaurantDetails}>
          <Text style={styles.restaurantName}>{safeRestaurant.name}</Text>
          <Text style={styles.restaurantLocation}>{safeRestaurant.location}</Text>
          <View style={styles.ratingInfo}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={styles.ratingText}>
              {safeRestaurant.aiRating || safeRestaurant.userRating || '4.5'} • {reviews.length} reviews
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search reviews..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={Colors.textSecondary}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
        </View>

      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          {reviews.length} reviews
        </Text>
        
        {searchQuery.length > 0 && (
          <Text style={styles.filterText}>
            Filtered by: "{searchQuery}"
          </Text>
        )}
      </View>

      <ScrollView style={styles.reviewsContainer} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading reviews...</Text>
          </View>
        ) : filteredReviews.length > 0 ? (
          filteredReviews.map((review, index) => renderReview(review, index))
        ) : (
          <View style={styles.noReviewsContainer}>
            <Ionicons name="document-text-outline" size={50} color={Colors.textSecondary} />
            <Text style={styles.noReviewsTitle}>No Comments Yet</Text>
            <Text style={styles.noReviewsText}>
              Be the first to review this restaurant!
            </Text>
          </View>
        )}
        </ScrollView>
      </SafeAreaView>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  headerRight: {
    width: 40,
  },
  refreshButton: {
    padding: 8,
  },
  restaurantInfo: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  restaurantImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 16,
  },
  restaurantDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  restaurantLocation: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  ratingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: 20,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    marginLeft: 12,
  },
  statsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  statsText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  filterText: {
    fontSize: 12,
    color: Colors.primary,
    marginTop: 4,
  },
  reviewsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  reviewCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  authorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  authorInitial: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  authorDetails: {
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  reviewDate: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  ratingContainer: {
    flexDirection: 'row',
  },
  reviewContent: {
    marginBottom: 12,
  },
  reviewText: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.text,
  },
  highlightedKeyword: {
    backgroundColor: '#FFF3CD',
    color: '#856404',
    fontWeight: '600',
    paddingHorizontal: 2,
    borderRadius: 3,
  },
  reviewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewSource: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  noReviewsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  noReviewsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  noReviewsText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 8,
  },
});