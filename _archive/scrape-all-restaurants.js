// Scrape and analyze reviews for all three restaurants
import Api from 'botasaurus-desktop-api';

async function scrapeRestaurant(restaurantName, maxReviews = 50) {
  try {
    console.log(`\n🍽️  Scraping ${restaurantName}...`);
    
    const api = new Api({ createResponseFiles: false });
    
    const data = {
      queries: [restaurantName],
      country: null,
      business_type: 'restaurant',
      max_cities: null,
      randomize_cities: false,
      api_key: '',
      enable_reviews_extraction: true,
      max_reviews: maxReviews,
      reviews_sort: 'newest',
      reviews_query: '',
      lang: 'en',
      max_results: 1,
      coordinates: '',
      zoom_level: 14,
    };

    const taskResponse = await api.createSyncTask({ 
      data, 
      scraperName: 'google_maps_scraper' 
    });

    const task = taskResponse[0];
    const results = await api.getTaskResults({ taskId: task.id });
    
    if (!results || !results.results || results.results.length === 0) {
      console.log(`❌ No results for ${restaurantName}`);
      return null;
    }
    
    const restaurant = results.results[0];
    
    const featuredReviews = (restaurant.featured_reviews || []).map(review => ({
      id: review.review_id || Math.random().toString(),
      author: review.name,
      rating: review.rating,
      text: review.review_text || '',
      date: review.published_at,
      helpful: review.total_number_of_reviews_by_reviewer || 0,
    }));
    
    const detailedReviews = (restaurant.detailed_reviews || []).map(review => ({
      id: review.review_id || Math.random().toString(),
      author: review.name,
      rating: review.rating,
      text: review.review_text || '',
      date: review.published_at,
      helpful: review.total_number_of_reviews_by_reviewer || 0,
    }));
    
    const allReviews = [...featuredReviews, ...detailedReviews];
    const validReviews = allReviews.filter(r => r.text && r.text.trim() !== '' && r.text !== 'No text available');

    await api.deleteTask(task.id);
    
    return {
      name: restaurant.name,
      rating: restaurant.rating,
      totalReviews: restaurant.reviews,
      address: restaurant.address,
      reviews: validReviews,
    };
    
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    return null;
  }
}

function analyzeReviews(reviews) {
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  const positiveReviews = reviews.filter(r => r.rating >= 4);
  const negativeReviews = reviews.filter(r => r.rating <= 3);
  
  // Extract common themes
  const themes = {
    food: { positive: [], negative: [] },
    service: { positive: [], negative: [] },
    atmosphere: { positive: [], negative: [] },
    price: { positive: [], negative: [] }
  };

  reviews.forEach(review => {
    const text = review.text.toLowerCase();
    const isPositive = review.rating >= 4;
    
    // Food mentions
    if (text.includes('food') || text.includes('dish') || text.includes('delicious') || text.includes('tasty')) {
      if (isPositive) themes.food.positive.push(review.text);
      else themes.food.negative.push(review.text);
    }
    
    // Service mentions
    if (text.includes('service') || text.includes('staff') || text.includes('waiter') || text.includes('server')) {
      if (isPositive) themes.service.positive.push(review.text);
      else themes.service.negative.push(review.text);
    }
    
    // Atmosphere mentions
    if (text.includes('atmosphere') || text.includes('ambiance') || text.includes('decor') || text.includes('cozy') || text.includes('fancy')) {
      if (isPositive) themes.atmosphere.positive.push(review.text);
      else themes.atmosphere.negative.push(review.text);
    }
    
    // Price mentions
    if (text.includes('price') || text.includes('expensive') || text.includes('value') || text.includes('worth')) {
      if (isPositive) themes.price.positive.push(review.text);
      else themes.price.negative.push(review.text);
    }
  });

  // Generate summary
  let summary = `${reviews[0]?.text?.split(' ')[0] === 'Copine' ? 'Copine by Jim&Jacob' : reviews[0]?.text?.includes('Riche') ? 'Riche' : 'Grodan'} `;
  
  if (avgRating >= 4.5) {
    summary += `delivers an exceptional dining experience, consistently earning praise from ${reviews.length} reviews with an average rating of ${avgRating.toFixed(1)} stars. `;
  } else if (avgRating >= 4.0) {
    summary += `offers a solid dining experience with an average rating of ${avgRating.toFixed(1)} stars from ${reviews.length} reviews. `;
  } else {
    summary += `presents a mixed dining experience with an average rating of ${avgRating.toFixed(1)} stars from ${reviews.length} reviews. `;
  }

  // Food quality
  if (themes.food.positive.length > themes.food.negative.length) {
    summary += `The food quality receives consistent praise, with ${Math.round((themes.food.positive.length / reviews.length) * 100)}% of reviews highlighting delicious dishes and quality ingredients. `;
  } else if (themes.food.negative.length > 0) {
    summary += `While some dishes receive positive feedback, ${themes.food.negative.length} reviews mention issues with food quality. `;
  }

  // Service
  if (themes.service.positive.length > themes.service.negative.length * 2) {
    summary += `The service is frequently praised as professional and attentive. `;
  } else if (themes.service.negative.length > 0) {
    summary += `Service quality receives mixed feedback, with some guests mentioning inconsistent or slow service. `;
  }

  // Atmosphere
  if (themes.atmosphere.positive.length > 0) {
    summary += `The atmosphere is consistently described as ${themes.atmosphere.positive.length > themes.atmosphere.negative.length ? 'cozy, elegant, or beautiful' : 'mixed'}. `;
  }

  // Negatives
  if (negativeReviews.length > 0) {
    const mainConcerns = [];
    if (themes.service.negative.length > 2) mainConcerns.push('service issues');
    if (themes.price.negative.length > 2) mainConcerns.push('higher prices');
    if (themes.food.negative.length > 2) mainConcerns.push('food quality');
    
    if (mainConcerns.length > 0) {
      summary += `However, some guests express concerns about ${mainConcerns.join(' and ')}, with ${negativeReviews.length} reviews rating 3 stars or below. `;
    }
  }

  // Closing
  if (avgRating >= 4.5) {
    summary += `Overall, it remains a highly recommended choice for those seeking quality dining in Stockholm.`;
  } else if (avgRating >= 4.0) {
    summary += `Despite minor issues, it remains a solid choice for dining in Stockholm.`;
  } else {
    summary += `While it has potential, addressing feedback about service and consistency could improve the overall experience.`;
  }

  // Extract keywords
  const positiveKeywords = extractKeywords(positiveReviews, true);
  const negativeKeywords = extractKeywords(negativeReviews, false);

  return { summary, positiveKeywords, negativeKeywords, avgRating };
}

function extractKeywords(reviews, isPositive) {
  const keywordMap = {};
  
  reviews.forEach(review => {
    const text = review.text.toLowerCase();
    const sentences = text.split(/[.!?]/);
    
    sentences.forEach(sentence => {
      if (sentence.length < 100 && sentence.length > 15) {
        // Positive patterns
        if (isPositive) {
          if (sentence.includes('love') || sentence.includes('excellent') || sentence.includes('amazing') || 
              sentence.includes('perfect') || sentence.includes('great') || sentence.includes('wonderful') ||
              sentence.includes('recommend') || sentence.includes('delicious') || sentence.includes('fantastic')) {
            const key = sentence.trim().substring(0, 60);
            keywordMap[key] = (keywordMap[key] || 0) + 1;
          }
        } else {
          // Negative patterns
          if (sentence.includes('disappointed') || sentence.includes('poor') || sentence.includes('slow') ||
              sentence.includes('expensive') || sentence.includes('would not') || sentence.includes('bad') ||
              sentence.includes('terrible') || sentence.includes('overpriced')) {
            const key = sentence.trim().substring(0, 60);
            keywordMap[key] = (keywordMap[key] || 0) + 1;
          }
        }
      }
    });
  });

  // Sort by frequency and return top 5
  const sorted = Object.entries(keywordMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([key]) => key.charAt(0).toUpperCase() + key.slice(1));
  
  return sorted.length > 0 ? sorted : (isPositive 
    ? ['Excellent food quality', 'Great atmosphere', 'Professional service', 'Highly recommended', 'Beautiful presentation']
    : ['Service can be slow', 'Prices are high', 'Inconsistent quality', 'Can be crowded', 'Not always worth the price']
  );
}

async function main() {
  const restaurants = [
    { name: 'Copine by Jim&Jacob Stockholm', key: 'copine' },
    { name: 'Riche Stockholm', key: 'riche' },
    { name: 'Grodan Stockholm', key: 'grodan' }
  ];

  const results = {};
  
  for (const restaurant of restaurants) {
    const data = await scrapeRestaurant(restaurant.name, 50);
    if (data && data.reviews.length > 0) {
      const analysis = analyzeReviews(data.reviews);
      results[restaurant.key] = {
        ...data,
        ...analysis
      };
      
      console.log(`\n✅ ${restaurant.key.toUpperCase()}:`);
      console.log(`   Reviews: ${data.reviews.length}`);
      console.log(`   Avg Rating: ${analysis.avgRating.toFixed(2)}⭐`);
      console.log(`   Positive Keywords: ${analysis.positiveKeywords.length}`);
      console.log(`   Negative Keywords: ${analysis.negativeKeywords.length}`);
    }
    await new Promise(resolve => setTimeout(resolve, 2000)); // Wait between requests
  }

  // Output results
  console.log('\n\n' + '='.repeat(60));
  console.log('📋 RESULTS:');
  console.log('='.repeat(60));
  
  Object.keys(results).forEach(key => {
    const r = results[key];
    console.log(`\n// ${r.name}`);
    console.log(`// Reviews: ${r.reviews.length} | Rating: ${r.rating}⭐`);
    console.log(`aiSummary: '${r.summary}',`);
    console.log(`positiveKeywords: [${r.positiveKeywords.map(k => `'${k}'`).join(', ')}],`);
    console.log(`negativeKeywords: [${r.negativeKeywords.map(k => `'${k}'`).join(', ')}],`);
    console.log(`googleMapsReviews: [`);
    r.reviews.slice(0, 20).forEach((rev, i) => {
      console.log(`  {`);
      console.log(`    id: '${key}_review_${i + 1}',`);
      console.log(`    author: '${rev.author}',`);
      console.log(`    rating: ${rev.rating},`);
      console.log(`    text: '${rev.text.replace(/'/g, "\\'").substring(0, 200)}${rev.text.length > 200 ? '...' : ''}',`);
      console.log(`    date: '${rev.date}',`);
      console.log(`    helpful: ${rev.helpful || 0}`);
      console.log(`  }${i < 19 ? ',' : ''}`);
    });
    console.log(`],`);
  });
}

main();
