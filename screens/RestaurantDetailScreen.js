import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Dimensions,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors } from '../constants/Colors';
import { RestaurantService } from '../services/restaurantService';

const { width, height } = Dimensions.get('window');

export const RestaurantDetailScreen = ({ navigation, route }) => {
  const { restaurant } = route.params;
  const [userHasRated, setUserHasRated] = useState(false);
  const [restaurantWithAI, setRestaurantWithAI] = useState(restaurant);

  // Use restaurant data directly without AI processing
  useEffect(() => {
    setRestaurantWithAI(restaurant);
  }, [restaurant]);

  const userRating = RestaurantService.getUserRating(restaurantWithAI.userRating);
  const overallRatingValue = parseFloat(restaurantWithAI.userRating);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Calculate recent ratings from latest 10 reviews and determine trend
  const getRecentRating = () => {
    if (!restaurantWithAI.googleMapsReviews || restaurantWithAI.googleMapsReviews.length === 0) {
      return null;
    }
    
    const recentReviews = restaurantWithAI.googleMapsReviews.slice(0, 10);
    const totalRating = recentReviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / recentReviews.length;
    const recentRatingValue = parseFloat(averageRating.toFixed(1));
    
    // Determine trend
    const difference = recentRatingValue - overallRatingValue;
    let trend = 'stable';
    let trendColor = '#6B7280'; // Gray for stable
    let trendLabel = 'Stable';
    let trendIcon = 'remove';
    
    if (difference > 0.3) {
      trend = 'hot';
      trendColor = '#10B981'; // Green for hot
      trendLabel = 'Hot';
      trendIcon = 'trending-up';
    } else if (difference < -0.3) {
      trend = 'decline';
      trendColor = '#EF4444'; // Red for decline
      trendLabel = 'In Decline';
      trendIcon = 'trending-down';
    }
    
    return {
      rating: averageRating.toFixed(1),
      count: recentReviews.length,
      reviews: recentReviews,
      trend,
      trendColor,
      trendLabel,
      trendIcon,
      difference: Math.abs(difference).toFixed(1)
    };
  };

  const recentRating = getRecentRating();

  // Animate pulse for Hot or In Decline trends
  useEffect(() => {
    if (recentRating && recentRating.trend !== 'stable') {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.08,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();
      return () => animation.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [recentRating?.trend, pulseAnim]);

  const handleRate = () => {
    setUserHasRated(true);
    // In a real app, this would submit the rating to the backend
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Hero Image */}
        <View style={styles.heroContainer}>
          <Image source={restaurantWithAI.image} style={styles.heroImage} />
          
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.white} />
          </TouchableOpacity>

          {/* Hero Gradient Overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.heroGradient}
          >
            <View style={styles.heroContent}>
              <Text style={styles.restaurantName}>{restaurantWithAI.name}</Text>
              <View style={styles.heroMeta}>
                <Ionicons name="location" size={16} color={Colors.white} />
                <Text style={styles.location}>{restaurantWithAI.location}</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Rating Section */}
          <View style={styles.ratingSection}>
            <View style={styles.ratingsBreakdown}>
              <View style={[styles.ratingCard, { backgroundColor: Colors.lightBlue }]}>
                <View style={styles.ratingCardHeader}>
                  <Ionicons name="people" size={20} color={Colors.blue} />
                  <Text style={styles.ratingCardTitle}>Overall Rating</Text>
                </View>
                <Text style={[styles.ratingCardValue, { color: Colors.blue }]}>
                  {userRating}
                </Text>
                <Text style={styles.ratingCardDescription}>
                  Average from {restaurantWithAI.reviews} reviews
                </Text>
              </View>

              {recentRating && (
                <Animated.View 
                  style={[
                    styles.ratingCard, 
                    { 
                      backgroundColor: Colors.lightGreen,
                      transform: [{ scale: pulseAnim }]
                    }
                  ]}
                >
                  <View style={styles.ratingCardHeader}>
                    <Ionicons name="time" size={20} color={Colors.primary} />
                    <Text style={styles.ratingCardTitle}>Recent</Text>
                  </View>
                  <View style={styles.recentRatingContent}>
                    <Text style={[styles.ratingCardValue, { color: Colors.primary }]}>
                      {recentRating.rating}
                    </Text>
                    {recentRating.trend !== 'stable' && (
                      <View style={[styles.trendBadge, { backgroundColor: recentRating.trendColor }]}>
                        <Ionicons 
                          name={recentRating.trendIcon} 
                          size={14} 
                          color={Colors.white} 
                          style={styles.trendIcon}
                        />
                        <Text style={styles.trendLabel}>{recentRating.trendLabel}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.ratingCardDescription}>
                    Latest {recentRating.count} reviews
                  </Text>
                </Animated.View>
              )}
            </View>
          </View>

          {/* Info Section */}
          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Ionicons name="restaurant" size={24} color={Colors.primary} />
                <Text style={styles.infoLabel}>Cuisine</Text>
                <Text style={styles.infoValue}>{restaurantWithAI.cuisine}</Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="cash" size={24} color={Colors.primary} />
                <Text style={styles.infoLabel}>Price Range</Text>
                <Text style={styles.infoValue}>{restaurantWithAI.priceRange}</Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="chatbubbles" size={24} color={Colors.primary} />
                <Text style={styles.infoLabel}>Reviews</Text>
                <Text style={styles.infoValue}>{restaurantWithAI.reviews}</Text>
              </View>
            </View>
          </View>

          {/* AI Summary Section - Show if we have AI data or keywords */}
          {(restaurantWithAI.aiSummary || restaurantWithAI.positiveKeywords || restaurantWithAI.negativeKeywords) && (
            <View style={styles.aiSummarySection}>
              <Text style={styles.sectionTitle}>AI Review Summary</Text>
              <View style={styles.aiSummaryCard}>
                {restaurantWithAI.aiSummary && (
                  <Text style={styles.aiSummaryText}>{restaurantWithAI.aiSummary}</Text>
                )}
                
                {/* Positive Keywords */}
                {restaurantWithAI.positiveKeywords && restaurantWithAI.positiveKeywords.length > 0 && (
                  <View style={styles.aspectsContainer}>
                    <Text style={styles.aspectsTitle}>What guests love:</Text>
                    <View style={styles.aspectsList}>
                      {restaurantWithAI.positiveKeywords.map((keyword, index) => (
                        <View key={index} style={[styles.aspectTag, styles.positiveTag]}>
                          <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                          <Text style={styles.aspectText}>{keyword}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* Negative Keywords */}
                {restaurantWithAI.negativeKeywords && restaurantWithAI.negativeKeywords.length > 0 && (
                  <View style={styles.aspectsContainer}>
                    <Text style={styles.aspectsTitle}>What guests don't like:</Text>
                    <View style={styles.aspectsList}>
                      {restaurantWithAI.negativeKeywords.map((keyword, index) => (
                        <View key={index} style={[styles.aspectTag, styles.negativeTag]}>
                          <Ionicons name="close-circle" size={16} color="#EF4444" />
                          <Text style={styles.aspectText}>{keyword}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* No AI Data Message */}
          {!restaurantWithAI.aiSummary && !restaurantWithAI.positiveKeywords && !restaurantWithAI.negativeKeywords && (
            <View style={styles.noAIDataSection}>
              <Text style={styles.sectionTitle}>AI Review Summary</Text>
              <View style={styles.noAIDataCard}>
                <Ionicons name="close-circle-outline" size={32} color={Colors.error} />
                <Text style={styles.noAIDataTitle}>NA</Text>
                <Text style={styles.noAIDataText}>
                  No comments yet
                </Text>
              </View>
            </View>
          )}

          {/* Usual Reviews Button */}
          {restaurantWithAI.googleMapsReviews && restaurantWithAI.googleMapsReviews.length > 0 && (
            <View style={styles.usualReviewsSection}>
              <TouchableOpacity 
                style={styles.usualReviewsButton}
                onPress={() => navigation.navigate('UsualComments', { restaurant: restaurantWithAI })}
              >
                <View style={styles.usualReviewsButtonContent}>
                  <Ionicons name="document-text-outline" size={24} color={Colors.primary} />
                  <View style={styles.usualReviewsButtonText}>
                    <Text style={styles.usualReviewsButtonTitle}>Usual Reviews</Text>
                    <Text style={styles.usualReviewsButtonSubtitle}>
                      Real Google Maps reviews and key insights
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={24} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          )}

          {/* Description */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.description}>{restaurantWithAI.description}</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsSection}>
            <TouchableOpacity
              style={[styles.actionButton, styles.primaryButton]}
              onPress={handleRate}
            >
              <Ionicons name="star" size={20} color={Colors.white} />
              <Text style={styles.primaryButtonText}>
                {userHasRated ? 'Rating Submitted!' : 'Rate This Restaurant'}
              </Text>
            </TouchableOpacity>

            <View style={styles.secondaryActions}>
              <TouchableOpacity 
                style={styles.secondaryButton}
                onPress={() => navigation.navigate('RestaurantReviews', { restaurant: restaurantWithAI })}
              >
                <Ionicons name="chatbubbles-outline" size={24} color={Colors.primary} />
                <Text style={styles.secondaryButtonText}>Reviews</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryButton}>
                <Ionicons name="bookmark-outline" size={24} color={Colors.primary} />
                <Text style={styles.secondaryButtonText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryButton}>
                <Ionicons name="share-social-outline" size={24} color={Colors.primary} />
                <Text style={styles.secondaryButtonText}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bottom Padding */}
          <View style={styles.bottomPadding} />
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
  scrollView: {
    flex: 1,
  },
  heroContainer: {
    height: height * 0.4,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  backButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  heroGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    justifyContent: 'flex-end',
  },
  heroContent: {
    padding: 20,
  },
  restaurantName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: 8,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    fontSize: 16,
    color: Colors.white,
    marginLeft: 6,
  },
  content: {
    padding: 20,
  },
  ratingSection: {
    marginBottom: 24,
  },
  combinedRatingCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  ratingLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: 8,
  },
  ratingValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  ratingValue: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  ratingSubtext: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  ratingsBreakdown: {
    flexDirection: 'row',
    gap: 12,
  },
  ratingCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
  },
  ratingCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 6,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  trendIcon: {
    marginRight: 4,
  },
  trendLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  recentRatingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  ratingCardValue: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  ratingCardDescription: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 14,
  },
  infoSection: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  infoItem: {
    alignItems: 'center',
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 8,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  aiSummarySection: {
    marginBottom: 24,
  },
  aiSummaryCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  aiSummaryText: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
    marginBottom: 16,
  },
  aspectsContainer: {
    marginBottom: 16,
  },
  aspectsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  aspectsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  aspectTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  positiveTag: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  negativeTag: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  aspectText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.text,
  },
  noAIDataSection: {
    marginBottom: 24,
  },
  noAIDataCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  noAIDataTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 12,
    marginBottom: 8,
  },
  noAIDataText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 4,
  },
  descriptionSection: {
    marginBottom: 24,
  },
  usualReviewsSection: {
    marginBottom: 24,
  },
  usualReviewsButton: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderColor: Colors.primary,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  usualReviewsButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  usualReviewsButtonText: {
    marginLeft: 16,
    flex: 1,
  },
  usualReviewsButtonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 4,
  },
  usualReviewsButtonSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  actionsSection: {
    marginBottom: 24,
  },
  actionButton: {
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  primaryButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  bottomPadding: {
    height: 40,
  },
});
