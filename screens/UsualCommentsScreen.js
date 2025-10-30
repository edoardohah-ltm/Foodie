import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors } from '../constants/Colors';

const { width } = Dimensions.get('window');

export const UsualCommentsScreen = ({ navigation, route }) => {
  const { restaurant } = route.params;
  const [selectedTab, setSelectedTab] = useState('reviews'); // 'reviews' or 'keywords'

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
          <Text style={styles.reviewText}>{review.text}</Text>
          {review.helpful > 0 && (
            <Text style={styles.helpfulText}>
              {review.helpful} people found this helpful
            </Text>
          )}
        </View>
      </View>
    );
  };

  const renderKeywords = () => {
    return (
      <View style={styles.keywordsContainer}>
        {/* Positive Keywords */}
        {restaurant.positiveKeywords && restaurant.positiveKeywords.length > 0 && (
          <View style={styles.keywordsSection}>
            <Text style={styles.keywordsTitle}>What guests love:</Text>
            <View style={styles.keywordsList}>
              {restaurant.positiveKeywords.map((keyword, index) => (
                <View key={index} style={[styles.keywordTag, styles.positiveTag]}>
                  <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                  <Text style={styles.keywordText}>{keyword}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Negative Keywords */}
        {restaurant.negativeKeywords && restaurant.negativeKeywords.length > 0 && (
          <View style={styles.keywordsSection}>
            <Text style={styles.keywordsTitle}>What guests don't like:</Text>
            <View style={styles.keywordsList}>
              {restaurant.negativeKeywords.map((keyword, index) => (
                <View key={index} style={[styles.keywordTag, styles.negativeTag]}>
                  <Ionicons name="close-circle" size={16} color="#EF4444" />
                  <Text style={styles.keywordText}>{keyword}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Usual Reviews</Text>
            <Text style={styles.headerSubtitle}>{restaurant.name}</Text>
          </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Restaurant Info Card */}
      <View style={styles.restaurantCard}>
        <Image source={restaurant.image} style={styles.restaurantImage} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.restaurantGradient}
        >
          <View style={styles.restaurantInfo}>
            <Text style={styles.restaurantName}>{restaurant.name}</Text>
            <Text style={styles.restaurantCuisine}>{restaurant.cuisine}</Text>
            <View style={styles.restaurantRating}>
              <Ionicons name="star" size={16} color="#FFD700" />
              <Text style={styles.ratingText}>{restaurant.userRating}</Text>
              <Text style={styles.reviewsCount}>({restaurant.reviews} reviews)</Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'reviews' && styles.activeTab]}
          onPress={() => setSelectedTab('reviews')}
        >
          <Ionicons 
            name="chatbubbles-outline" 
            size={20} 
            color={selectedTab === 'reviews' ? Colors.white : Colors.textSecondary} 
          />
          <Text style={[styles.tabText, selectedTab === 'reviews' && styles.activeTabText]}>
            Real Reviews
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'keywords' && styles.activeTab]}
          onPress={() => setSelectedTab('keywords')}
        >
          <Ionicons 
            name="key-outline" 
            size={20} 
            color={selectedTab === 'keywords' ? Colors.white : Colors.textSecondary} 
          />
          <Text style={[styles.tabText, selectedTab === 'keywords' && styles.activeTabText]}>
            Key Words
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedTab === 'reviews' ? (
          <View style={styles.reviewsContainer}>
            <Text style={styles.sectionTitle}>
              Real Google Maps Reviews ({restaurant.googleMapsReviews?.length || 0})
            </Text>
            {restaurant.googleMapsReviews && restaurant.googleMapsReviews.length > 0 ? (
              restaurant.googleMapsReviews.map((review, index) => renderReview(review, index))
            ) : (
              <View style={styles.noReviewsContainer}>
                <Ionicons name="chatbubbles-outline" size={48} color={Colors.textSecondary} />
                <Text style={styles.noReviewsText}>No reviews available</Text>
              </View>
            )}
          </View>
        ) : (
          renderKeywords()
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
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  restaurantCard: {
    height: 200,
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  restaurantImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  restaurantGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    justifyContent: 'flex-end',
  },
  restaurantInfo: {
    padding: 16,
  },
  restaurantName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: 4,
  },
  restaurantCuisine: {
    fontSize: 16,
    color: Colors.white,
    opacity: 0.9,
    marginBottom: 8,
  },
  restaurantRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.white,
    marginLeft: 4,
  },
  reviewsCount: {
    fontSize: 14,
    color: Colors.white,
    opacity: 0.8,
    marginLeft: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  activeTab: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: Colors.white,
  },
  content: {
    flex: 1,
  },
  reviewsContainer: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  reviewCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  authorInitial: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.white,
  },
  authorDetails: {
    flex: 1,
  },
  authorName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  reviewDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewContent: {
    marginTop: 8,
  },
  reviewText: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.text,
  },
  helpfulText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 8,
    fontStyle: 'italic',
  },
  noReviewsContainer: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  noReviewsText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 16,
  },
  keywordsContainer: {
    paddingHorizontal: 16,
  },
  keywordsSection: {
    marginBottom: 24,
  },
  keywordsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  keywordsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  keywordTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  positiveTag: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#10B981',
  },
  negativeTag: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  keywordText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
});
