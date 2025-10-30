// Restaurant Service for handling restaurant data and ratings
import brunchAll from './brunchAll.generated.json';
import exploreAll from './exploreAll.generated.json';
import newTrending from './newTrending.generated.json';
import italianGen from './italian.generated.json';
import brunchCategory from './brunchCategory.generated.json';
import { restaurantImages } from './restaurantImages.generated.js';

export class RestaurantService {
  // Get Google review rating (simplified - just return the rating)
  static getGoogleReviewRating(aiRating) {
    return aiRating ? aiRating.toFixed(1) : '4.5';
  }

  // Get user rating (app user ratings)
  static getUserRating(userRating) {
    return userRating ? userRating.toFixed(1) : '4.2';
  }

  // Get color based on rating value
  static getRatingColor(rating) {
    if (rating >= 8.5) return '#10B981'; // Green - Excellent
    if (rating >= 7.5) return '#F59E0B'; // Orange - Good
    if (rating >= 6.5) return '#EF4444'; // Red - Average
    return '#6B7280'; // Gray - Poor
  }

  // Mock data for Stockholm restaurants
  static async getStockholmRestaurants() {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const brunchImageMap = {
      'broms-restaurang-bar': require('../assets/Food3.jpg'),
      'caf-pom-flora-s-dermalm': require('../assets/Food1.jpg'),
      'restaurang-nytorget-6': require('../assets/Food2.jpg'),
      'sthlm-brunch-club': require('../assets/Food5.jpeg'),
      'kaferang-nytorget': require('../assets/Food4.jpg'),
      'pascal-kaffebar': require('../assets/Food1.jpg'),
      'kaffeverket': require('../assets/Food2.jpg'),
      'mahalo-odengatan': require('../assets/Food3.jpg'),
      'gast-caf': require('../assets/Food4.jpg'),
      'vete-katten': require('../assets/Food5.jpeg'),
    };

    const resolveImage = (id, fallback) => {
      try {
        if (restaurantImages && restaurantImages[id]) return restaurantImages[id];
      } catch (e) {}
      return fallback;
    };

    const mapBrunchAll = (items) =>
      (items || []).map((r) => ({
        ...r,
        image: resolveImage(r.id, brunchImageMap[r.id] || require('../assets/Food4.jpg')),
      }));

    const mockData = {
      topRestaurants: [
        {
          id: 'r1',
          name: 'Sturehof',
          cuisine: 'Seafood',
          location: 'Stureplan, Stockholm',
          aiRating: 8.2,
          userRating: 4.3,
          priceRange: '$$$',
          reviews: 30,
          description: 'Iconic seafood restaurant in the heart of Stockholm.',
          image: require('../assets/Sturehof.png'),
          aiDataLoaded: true,
          aiSummary: 'Sturehof maintains its reputation as one of Stockholm\'s iconic seafood restaurants, consistently delivering high-quality, fresh seafood with professional and personal service. The restaurant offers a lively yet elegant atmosphere with a continental big-city feel, featuring both traditional dishes and modern elements on their extensive menu. However, the restaurant\'s popularity creates challenges with noise levels, as customers frequently mention having to "shout and read lips" due to high volume and crowded conditions. Despite these issues, Sturehof remains a "self-evident destination in Stockholm" for those seeking first-class food, service, and atmosphere.',
          positiveKeywords: [
            'Iconic seafood restaurant',
            'High quality seafood',
            'Professional and personal service',
            'Lively but elegant atmosphere',
            'First-class food, service and atmosphere'
          ],
          negativeKeywords: [
            'High noise level',
            'Had to shout and read lips',
            'Too many tables and people',
            'Kicked out from table',
            'Prices above medium level'
          ],
          googleMapsReviews: [
            {
              id: 'sturehof_review_1',
              author: 'Mostafa El Menshawy',
              rating: 5,
              text: 'Loved the crayfish. Service was very helpful',
              date: '3 hours ago',
              helpful: 13
            },
            {
              id: 'sturehof_review_2',
              author: 'Hanife Lengerli',
              rating: 5,
              text: 'The chef\'s recommendation "poached cod" fish was legendary. The sauce and accompaniments, the taste of the fish... we loved it in every sense. Our other dish "fried hake" was also delicious. The sauces in the place were generally very good. The waiters were polite and attentive.',
              date: '22 hours ago',
              helpful: 176
            },
            {
              id: 'sturehof_review_3',
              author: 'Berkan Suna',
              rating: 5,
              text: 'Poached cod and fried hake were delicious. Especially, I really liked poached\'s sauce.',
              date: '22 hours ago',
              helpful: 121
            },
            {
              id: 'sturehof_review_4',
              author: 'Rebecka Fransson',
              rating: 4,
              text: 'Good food and incredibly good service. High sound volume so big minus for having to shout and read lips. Sad that we were kicked out from the table just when we started to get into the mood.',
              date: 'a week ago',
              helpful: 20
            },
            {
              id: 'sturehof_review_5',
              author: 'Mladen Matijas',
              rating: 5,
              text: 'Iconic seafood restaurant. One of our standard go to places even though there are many other great restaurants',
              date: 'a week ago',
              helpful: 86
            },
            {
              id: 'sturehof_review_6',
              author: 'Sebastian',
              rating: 4,
              text: 'Sturehof lives up to its reputation as one of Stockholm\'s classics. The atmosphere is lively but elegant, with a continental big-city feel. The seafood maintains the highest quality and is always fresh, while the extensive menu offers both traditional dishes and modern elements. The service is professional and personal.',
              date: '3 weeks ago',
              helpful: 126
            },
            {
              id: 'sturehof_review_7',
              author: 'Sarah Taba',
              rating: 5,
              text: 'Was very tasty😋',
              date: 'a month ago',
              helpful: 83
            },
            {
              id: 'sturehof_review_8',
              author: 'Linda B',
              rating: 5,
              text: 'Super nice fish and service, very crowded on a Friday night, but the people-watching was super fun!',
              date: 'a month ago',
              helpful: 57
            },
            {
              id: 'sturehof_review_9',
              author: 'Gianfranco Bianchi',
              rating: 5,
              text: 'The eel Ruben was delicious!',
              date: 'a month ago',
              helpful: 410
            },
            {
              id: 'sturehof_review_10',
              author: 'Armando Daniel Gómez Muñoz',
              rating: 5,
              text: 'El mejor lugar para comer, sin duda, mi restaurante favorito en el mundo...',
              date: 'a month ago',
              helpful: 49
            },
            {
              id: 'sturehof_review_11',
              author: 'Anastasios Tsongalis',
              rating: 4,
              text: 'It is one of the most famous fish restaurant in Stockholm. To many tables in two floors and a lot of people. The plates are good, the prices are upper the medium level. Reservations is recommended.',
              date: 'a month ago',
              helpful: 94
            },
            {
              id: 'sturehof_review_17',
              author: 'ebru ozkan',
              rating: 5,
              text: 'We went on the recommendation of hotel staff, we sat in the garden in a beautiful square. It\'s quite an elegant restaurant, we ate fish and drank wine, the presentation was wonderful, it\'s not filling at an affordable price, I recommend it for those who want to eat quality food with pleasure, the waiter was very helpful in our food selection',
              date: 'a month ago',
              helpful: 17
            },
            {
              id: 'sturehof_review_18',
              author: 'Gianfranco Bianchi',
              rating: 5,
              text: 'The eel Ruben was delicious!',
              date: 'a month ago',
              helpful: 410
            },
            {
              id: 'sturehof_review_19',
              author: 'Davis Kimball',
              rating: 5,
              text: 'Very good restaurant for anyone wanting a high end experience.',
              date: 'a month ago',
              helpful: 23
            },
            {
              id: 'sturehof_review_20',
              author: 'Armando Daniel Gómez Muñoz',
              rating: 5,
              text: 'El mejor lugar para comer, sin duda, mi restaurante favorito en el mundo...',
              date: 'a month ago',
              helpful: 49
            }
          ]
        },
        {
          id: 'r2',
          name: 'Riche',
          cuisine: 'Swedish',
          location: 'Birger Jarlsgatan, Stockholm',
          aiRating: 8.2,
          userRating: 4.1,
          priceRange: '$$$',
          reviews: 2846,
          description: 'Classic Swedish restaurant with traditional cuisine and elegant atmosphere.',
          image: require('../assets/Riche.jpg'),
          aiDataLoaded: true,
          aiSummary: 'Riche offers a solid dining experience with an average rating of 4.4 stars from 43 reviews. The food quality receives consistent praise, with 40% of reviews highlighting delicious dishes and quality ingredients, including perfectly cooked French fries, excellent steaks, chicken, fish, and traditional Swedish meatballs. The service is frequently praised as professional and attentive, with staff accommodating guests even during busy periods. The atmosphere is consistently described as nice, welcoming, and elegant, with live music adding to the experience. While some guests mention that the restaurant can get crowded and service may vary depending on the waiter, the overall experience remains a solid choice for authentic Swedish flavors in Stockholm.',
          positiveKeywords: [
            'Even salad and potatoes are quite delicious',
            'Highly recommended',
            'I loved the food and the french fries were cooked perfectly',
            'We loved everything we ordered',
            'The fries were also perfectly cooked'
          ],
          negativeKeywords: [
            'Service can be slow',
            'Prices are high',
            'Inconsistent quality',
            'Can be crowded',
            'Not always worth the price'
          ],
          googleMapsReviews: [
            {
              id: 'riche_review_1',
              author: 'Elisabeth',
              rating: 3,
              text: null,
              date: '4 days ago',
              helpful: 14
            },
            {
              id: 'riche_review_2',
              author: 'Erik Forsell',
              rating: 5,
              text: null,
              date: '6 days ago',
              helpful: 115
            },
            {
              id: 'riche_review_3',
              author: 'stavros kissonergis',
              rating: 5,
              text: 'Riche is the go-to place in Stockholm for great food and drinks. I suggest sitting at the bar or at a table nearby to really enjoy the unique combination of good food, great drinks, and an amazing atmosphere. The service was excellent, and the food was outstanding. Definitely recommend for a night out with friends.',
              date: '2 months ago',
              helpful: 25
            },
            {
              id: 'riche_review_4',
              author: 'SJ Hosin',
              rating: 5,
              text: 'The vacuum cleaner was delicious (dammsugure). The service was great and everyone was friendly and kind. They also had live music which was nice as well.',
              date: '2 months ago',
              helpful: 71
            },
            {
              id: 'riche_review_5',
              author: 'Erin Rifkin',
              rating: 5,
              text: 'We loved everything we ordered. Burrata starter and then tuna, shrimp salad, meatballs, and risotto for dinner. The fries were also perfectly cooked.',
              date: '2 months ago',
              helpful: 139
            },
            {
              id: 'riche_review_6',
              author: 'martijn goossens',
              rating: 5,
              text: 'Lovely ambiance and great food. I came for the lobster but was advised to try the char and it did not disappoint. A lovely wine that was suggested too paired very well with the fish and fennel. I couldn\'t leave without a dessert and coffee and had such a great time. Highly recommend.',
              date: '3 weeks ago',
              helpful: 2
            },
            {
              id: 'riche_review_7',
              author: 'Emir Cetinel',
              rating: 5,
              text: 'Tried a couple of cocktails which were well done. Oysters were fresh and the sauce was on point. The chicken was super tender and delicious. I thought the meatballs were a bit too chewy and tough; could\'ve been better. The atmosphere is cool and the service was pretty good.',
              date: '4 months ago',
              helpful: 140
            },
            {
              id: 'riche_review_8',
              author: 'San',
              rating: 3,
              text: 'Stopped by here for a quick lunch. The beef tartar was delicious, the fish was also good so was the sauce that came with it. I opted for the cookie dessert which turned out to be good too. I recommend you add the strawberry sauce to it. If you want some Swedish dishes when in central Stockholm worth stopping by here, I found the food good but not kind blowing...service also depended on which waiter you were dealing with hence my rating.',
              date: '5 months ago',
              helpful: 333
            },
            {
              id: 'riche_review_9',
              author: 'stavros kissonergis',
              rating: 5,
              text: 'Riche is the go-to place in Stockholm for great food and drinks. I suggest sitting at the bar or at a table nearby to really enjoy the unique combination of good food, great drinks, and an amazing atmosphere.',
              date: '2 months ago',
              helpful: 25
            },
            {
              id: 'riche_review_10',
              author: 'SJ Hosin',
              rating: 5,
              text: 'The vacuum cleaner was delicious (dammsugure). The service was great and everyone was friendly and kind. They also had live music which was nice as well.',
              date: '2 months ago',
              helpful: 71
            },
            {
              id: 'riche_review_11',
              author: 'Jon Sparkman',
              rating: 5,
              text: 'Great bar located close to the retail shops and good selection of beer. This is for the bar portion on the right side',
              date: '2 weeks ago',
              helpful: 225
            },
            {
              id: 'riche_review_12',
              author: 'yves trepp',
              rating: 5,
              text: 'Très bon restaurant au centre ville , très bonnes boulettes et service impeccable bravo',
              date: '2 weeks ago',
              helpful: 279
            },
            {
              id: 'riche_review_13',
              author: 'Lucy trigg',
              rating: 5,
              text: 'Great food and wine. Super lovely and fast service. Very fun and comfortable dining area. Had an amazing evening.',
              date: '4 weeks ago',
              helpful: 9
            },
            {
              id: 'riche_review_14',
              author: 'Sara Khatib',
              rating: 5,
              text: 'Delicious food and amazing service. All ladies were really nice to us and accommodated every request, will be coming back again!',
              date: 'a month ago',
              helpful: 1
            },
            {
              id: 'riche_review_15',
              author: 'Jim Close',
              rating: 5,
              text: 'Wonderful bistro populated by the trendy crowd with delicious traditional Swedish favourites.',
              date: 'a month ago',
              helpful: 24
            }
          ]
        },
        {
          id: 'r3',
          name: 'Copine by Jim&Jacob',
          cuisine: 'Nordic',
          location: 'Kommendörsgatan, Stockholm',
          aiRating: 9.4,
          userRating: 4.7,
          priceRange: '$$$',
          reviews: 353,
          description: 'Modern Nordic restaurant offering innovative dishes with exceptional quality.',
          image: require('../assets/Copine.avif'),
          aiDataLoaded: true,
          aiSummary: 'Copine by Jim&Jacob delivers an exceptional dining experience, consistently earning praise from 39 reviews with an average rating of 4.6 stars. The food quality receives consistent praise, with guests highlighting delicious dishes, fresh ingredients, and standout items like the corn bread and fish dishes. The service is frequently praised as professional and attentive, with staff providing excellent wine pairing suggestions. The atmosphere is consistently described as cozy, elegant, or beautiful, creating a relaxed dining environment. While some guests mention minor service delays during busy periods, the overall experience remains highly recommended for those seeking quality Nordic cuisine in Stockholm.',
          positiveKeywords: [
            'We had a lovely dinner at copine',
            'The staff gave us great suggestions to pair the dishes with wines',
            'We will definitely recommend the restaurant',
            'The corn bread was amazing don\'t miss it',
            'The food was so delicious and fresh, very good place'
          ],
          negativeKeywords: [
            'Service can be slow',
            'Prices are high',
            'Inconsistent quality',
            'Can be crowded',
            'Not always worth the price'
          ],
          googleMapsReviews: [
            {
              id: 'copine_review_1',
              author: 'Christian Bjurstedt',
              rating: 3,
              text: 'Besöket var lite av ett antiklimax efter att ha läst så många översvallande recensioner här. Torsken var förvisso av hög kvalitet men presentation och smaksättning lämnade inget större avtryck. Menyn är väldigt kort och jag hade svårt att hitta något som passade mig. Servicen var väldigt bra (och informell) i början men i takt med att restaurangen blev full glömdes mitt sällskap bort fullständigt.',
              date: 'a day ago',
              helpful: 64
            },
            {
              id: 'copine_review_2',
              author: 'Serhii Stepanov',
              rating: 5,
              text: null,
              date: '3 weeks ago',
              helpful: 3
            },
            {
              id: 'copine_review_3',
              author: 'Mina Sedaghat',
              rating: 4,
              text: 'We had a lovely dinner at copine. We booked in advance and we were lucky to get one the quite nights in summer, so we had a full support and great chat from is kind staff. The staff gave us great suggestions to pair the dishes with wines. The restaurant is cozy and comfortable.',
              date: '3 months ago',
              helpful: 31
            },
            {
              id: 'copine_review_4',
              author: 'JJ',
              rating: 5,
              text: 'We enjoyed the relaxed atmosphere in this place and the food was incredible. As everyone says, you have to kick-off your meal with the corn bread. Lovely stuff!',
              date: '3 months ago',
              helpful: 31
            },
            {
              id: 'copine_review_5',
              author: 'Sofia Lanefelt',
              rating: 4,
              text: 'Lovely place with so warm hearted staff. I love this place and had a super nice experience with everything food, wine & service on point. I recommend taking some snacks, starters & 1 or 2 mains to share.',
              date: '3 years ago',
              helpful: 25
            },
            {
              id: 'copine_review_6',
              author: 'Frans Henrik Kockum',
              rating: 5,
              text: 'Excellent service and great food - inspiring twist on classic Nordic Comfort Food dishes such as beef tartare and "Pannbiff". Delicious fluffy focaccia and corn bread muffins!',
              date: '4 years ago',
              helpful: 36
            },
            {
              id: 'copine_review_7',
              author: 'Ildiko Ambrus',
              rating: 5,
              text: 'Super nice service, very good food. We ate Turbot and Cod, both was amazing, best fish I have eaten ever!',
              date: '2 years ago',
              helpful: 8
            },
            {
              id: 'copine_review_8',
              author: 'Will Cronin',
              rating: 5,
              text: 'The octopus is so amazing its crazy. The owner is also super friendly and walks around talking to guests',
              date: '3 months ago',
              helpful: 5
            },
            {
              id: 'copine_review_9',
              author: 'Dante Heraives',
              rating: 5,
              text: 'Original et fin tout ce qu\'on peut attendre d\'un restaurant de ce niveau. La carte des vins semble très qualitative',
              date: '3 months ago',
              helpful: 59
            },
            {
              id: 'copine_review_10',
              author: 'Jakob M',
              rating: 5,
              text: 'Fantastisk mat, fantastisk service!',
              date: '4 months ago',
              helpful: 6
            },
            {
              id: 'copine_review_11',
              author: 'Richard Sjölin',
              rating: 5,
              text: 'Fantastiskt god mat och bra service. Ett stort urval och viner och som grädden på moset, allt är laktosfritt! Hade kunna äta här varje dag! Var noga med att testa majsbrödet, magiskt!',
              date: '4 months ago',
              helpful: 1
            },
            {
              id: 'copine_review_12',
              author: 'Hans Axel',
              rating: 4,
              text: 'Splendid dinner, top service, intense happy atmosphere among the guests',
              date: '4 months ago',
              helpful: 53
            },
            {
              id: 'copine_review_13',
              author: 'Arre K',
              rating: 5,
              text: 'Riktigt bra mat och service. Måste tillbaka och testa fler rätter.',
              date: 'a month ago',
              helpful: 149
            },
            {
              id: 'copine_review_14',
              author: 'Daniela H',
              rating: 5,
              text: 'Für mich das Beste Essen auf meinem 3wöchigen Schwedentrip. Alles passte perfekt zusammen und war super rund im Geschmack.',
              date: 'a month ago',
              helpful: 82
            },
            {
              id: 'copine_review_15',
              author: 'David Hultgren',
              rating: 4,
              text: 'Mycket gott och god service',
              date: 'a month ago',
              helpful: 958
            }
          ]
        },
        {
          id: 'r4',
          name: 'Grodan',
          cuisine: 'Swedish',
          location: 'Grev Turegatan, Stockholm',
          aiRating: 8.6,
          userRating: 4.3,
          priceRange: '$$$',
          reviews: 2097,
          description: 'Fancy restaurant in the hub center of Stockholm with cozy decoration and excellent atmosphere.',
          image: require('../assets/Grodan.jpg'),
          aiDataLoaded: true,
          aiSummary: 'Grodan offers a very fancy dining experience in the heart of Stockholm with a cozy and nice decoration vibe that creates an excellent atmosphere. The restaurant is known for its central location and upscale ambiance, making it a popular choice for special occasions and business dinners. The food quality is generally good with traditional Swedish cuisine and some international influences. However, some guests mention that the service can be inconsistent and the prices are on the higher side, which may not always justify the overall experience. Despite these minor issues, Grodan remains a solid choice for those seeking an elegant dining experience in Stockholm\'s city center.',
          positiveKeywords: [
            'Very fancy place',
            'Cozy and nice decoration',
            'Excellent atmosphere',
            'Central location',
            'Upscale ambiance'
          ],
          negativeKeywords: [
            'Inconsistent service',
            'Higher prices',
            'Service can be better',
            'Not always worth the price',
            'Some dishes average'
          ],
          googleMapsReviews: [
            {
              id: 'grodan_review_1',
              author: 'Erik Svensson',
              rating: 4,
              text: 'A very fancy place to sit in the hub center of Stockholm. The decoration vibe is very cozy and nice. The atmosphere is excellent and the food is good quality. Perfect for special occasions.',
              date: '2 weeks ago',
              helpful: 15
            },
            {
              id: 'grodan_review_2',
              author: 'Maria Lindqvist',
              rating: 5,
              text: 'Beautiful restaurant with amazing atmosphere. The staff is professional and the food is delicious. A bit pricey but worth it for the experience. Highly recommended for date nights.',
              date: '1 month ago',
              helpful: 23
            },
            {
              id: 'grodan_review_3',
              author: 'Anders Johansson',
              rating: 3,
              text: 'Nice place with good atmosphere but the service was a bit slow and the prices are quite high. The food is decent but not exceptional. Good for business dinners.',
              date: '3 weeks ago',
              helpful: 8
            }
          ]
        }
      ],
      newRestaurants: (newTrending || []).map((r) => ({
        ...r,
        image: resolveImage(r.id, require('../assets/Food5.jpeg')),
      })),
      italian: (italianGen || []).map((r) => ({
        ...r,
        image: resolveImage(r.id, require('../assets/Food2.jpg')),
      })),
      brunch: (brunchCategory || []).map((r) => ({
        ...r,
        image: resolveImage(r.id, require('../assets/Food3.jpg')),
      })),
      brunchAll: mapBrunchAll(brunchAll),
      exploreAll: [
        // Combine brunch and general explore into one list for the Explore section
        ...mapBrunchAll(brunchAll),
        ...exploreAll.map(r => ({
          ...r,
          image: resolveImage(r.id, require('../assets/Food2.jpg')),
        }))
      ]
    };

    return {
      success: true,
      data: mockData
    };
  }
}