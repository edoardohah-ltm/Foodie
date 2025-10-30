import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import the restaurant screens
import { ExploreScreen } from './screens/ExploreScreen';
import { FavoritesScreen } from './screens/FavoritesScreen';
import { ReviewsScreen } from './screens/ReviewsScreen';
import { UserProfileScreen } from './screens/UserProfileScreen';
import { CategoryRestaurantsScreen } from './screens/CategoryRestaurantsScreen';
import { RestaurantDetailScreen } from './screens/RestaurantDetailScreen';
import { UsualCommentsScreen } from './screens/UsualCommentsScreen';
import { APITestScreen } from './screens/APITestScreen';

// Import colors
import { Colors } from './constants/Colors';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Stack navigator for Explore
const ExploreStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ExploreMain" component={ExploreScreen} />
    <Stack.Screen name="CategoryRestaurants" component={CategoryRestaurantsScreen} />
    <Stack.Screen name="RestaurantDetail" component={RestaurantDetailScreen} />
    <Stack.Screen name="RestaurantReviews" component={ReviewsScreen} />
    <Stack.Screen name="UsualComments" component={UsualCommentsScreen} />
  </Stack.Navigator>
);

// Stack navigator for Favorites
const FavoritesStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="FavoritesMain" component={FavoritesScreen} />
    <Stack.Screen name="RestaurantDetail" component={RestaurantDetailScreen} />
    <Stack.Screen name="UsualComments" component={UsualCommentsScreen} />
  </Stack.Navigator>
);

// Stack navigator for Reviews
const ReviewsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ReviewsMain" component={ReviewsScreen} />
  </Stack.Navigator>
);

// Stack navigator for Profile
const ProfileStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ProfileMain" component={UserProfileScreen} />
  </Stack.Navigator>
);

// Stack navigator for API Test
const APITestStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="APITestMain" component={APITestScreen} />
  </Stack.Navigator>
);

// Main Tab Navigator
const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;

        if (route.name === 'Explore') {
          iconName = focused ? 'restaurant' : 'restaurant-outline';
        } else if (route.name === 'Favorites') {
          iconName = focused ? 'heart' : 'heart-outline';
        } else if (route.name === 'Reviews') {
          iconName = focused ? 'star' : 'star-outline';
        } else if (route.name === 'APITest') {
          iconName = focused ? 'code-slash' : 'code-slash-outline';
        } else if (route.name === 'Profile') {
          iconName = focused ? 'person' : 'person-outline';
        }

        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.textSecondary,
      tabBarStyle: {
        backgroundColor: Colors.white,
        borderTopColor: Colors.border,
        borderTopWidth: 1,
        paddingBottom: 16,
        paddingTop: 16,
        height: 90,
        elevation: 8,
        shadowColor: Colors.shadow,
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      tabBarLabelStyle: {
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 4,
      },
      headerShown: false,
    })}
  >
    <Tab.Screen 
      name="Explore" 
      component={ExploreStack}
      options={{
        title: 'Discover',
      }}
    />
    <Tab.Screen 
      name="Favorites" 
      component={FavoritesStack}
      options={{
        title: 'Favorites',
      }}
    />
    <Tab.Screen 
      name="Reviews" 
      component={ReviewsStack}
      options={{
        title: 'Reviews',
      }}
    />
    <Tab.Screen 
      name="APITest" 
      component={APITestStack}
      options={{
        title: 'API Test',
      }}
    />
    <Tab.Screen 
      name="Profile" 
      component={ProfileStack}
      options={{
        title: 'Profile',
      }}
    />
  </Tab.Navigator>
);

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" backgroundColor={Colors.white} />
        <TabNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
