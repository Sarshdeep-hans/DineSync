/**
 * DineSync - Home & Discovery Script
 */

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('home');

  const searchInput = document.getElementById('searchInput');
  const cityInput = document.getElementById('cityInput');
  const cuisineSelect = document.getElementById('cuisineSelect');
  const sortSelect = document.getElementById('sortSelect');
  const searchBtn = document.getElementById('searchBtn');
  const restaurantsContainer = document.getElementById('restaurantsContainer');
  const resultsCount = document.getElementById('resultsCount');

  // Fallback banner images based on cuisine
  const getCuisineImage = (cuisines, uploadedUrl) => {
    if (uploadedUrl) return uploadedUrl;
    const str = (Array.isArray(cuisines) ? cuisines.join(' ') : (cuisines || '')).toLowerCase();
    if (str.includes('bbq') || str.includes('american') || str.includes('smokehouse') || str.includes('burger')) {
      return 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80';
    }
    if (str.includes('dhaba') || str.includes('punjabi')) {
      return 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=700&q=80';
    }
    if (str.includes('italian') || str.includes('pizza') || str.includes('pasta')) {
      return 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=700&q=80';
    }
    if (str.includes('indian') || str.includes('biryani') || str.includes('curry')) {
      return 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80';
    }
    if (str.includes('japanese') || str.includes('sushi') || str.includes('ramen')) {
      return 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=700&q=80';
    }
    if (str.includes('french') || str.includes('bistro')) {
      return 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=700&q=80';
    }
    return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80';
  };

  const fetchRestaurants = async () => {
    try {
      restaurantsContainer.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="spinner"></div>
          <p style="margin-top: 14px;">Searching available dining establishments...</p>
        </div>
      `;

      const params = {
        search: searchInput.value.trim(),
        city: cityInput.value.trim(),
        cuisine: cuisineSelect.value,
        sort: sortSelect.value
      };

      const response = await apiClient.get('/restaurants', params);
      const restaurants = response.data?.restaurants || [];

      resultsCount.textContent = `Showing ${restaurants.length} approved culinary ${restaurants.length === 1 ? 'venue' : 'venues'}`;

      if (restaurants.length === 0) {
        restaurantsContainer.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <div class="empty-icon">🍽️</div>
            <h3 class="empty-title">No Restaurants Found</h3>
            <p>Try adjusting your search criteria, selecting another cuisine, or clearing filters.</p>
            <button id="resetFiltersBtn" class="btn btn-outline btn-sm" style="margin-top: 16px;">Reset All Filters</button>
          </div>
        `;

        document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
          searchInput.value = '';
          cityInput.value = '';
          cuisineSelect.value = '';
          sortSelect.value = 'createdAt';
          fetchRestaurants();
        });
        return;
      }

      restaurantsContainer.innerHTML = restaurants
        .map((r) => {
          const imgUrl = getCuisineImage(r.cuisine, r.images?.[0] || r.logoUrl);
          const cuisineList = Array.isArray(r.cuisine) ? r.cuisine : [r.cuisine];
          const cuisinePills = cuisineList
            .slice(0, 3)
            .map((c) => `<span class="cuisine-tag">${c}</span>`)
            .join('');

          const city = r.address?.city || 'Location unavailable';
          const street = r.address?.street ? `${r.address.street}, ` : '';
          const hours = r.operatingHours ? `${formatTime(r.operatingHours.open)} - ${formatTime(r.operatingHours.close)}` : 'Hours on request';

          return `
            <article class="restaurant-card">
              <div class="card-img-wrap">
                <img src="${imgUrl}" alt="${r.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80'">
                <span class="card-badge">Verified Partner</span>
                <span class="card-price">${r.priceRange || '$$'}</span>
              </div>
              <div class="card-body">
                <h3 class="card-title">${r.name}</h3>
                <div class="card-cuisine">${cuisinePills}</div>
                <p class="card-desc">${r.description}</p>
                <div class="card-meta">
                  <span>📍 ${city}</span>
                  <span>⏰ ${hours}</span>
                </div>
                <div style="margin-top: 16px;">
                  <a href="/pages/restaurant.html?id=${r._id}" class="btn btn-primary btn-full">
                    View Menu & Reserve Table
                  </a>
                </div>
              </div>
            </article>
          `;
        })
        .join('');
    } catch (err) {
      restaurantsContainer.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">⚠️</div>
          <h3 class="empty-title">Failed to load restaurants</h3>
          <p>${err.message}</p>
          <button onclick="location.reload()" class="btn btn-primary btn-sm" style="margin-top: 16px;">Retry Connection</button>
        </div>
      `;
    }
  };

  // Event Listeners
  searchBtn.addEventListener('click', fetchRestaurants);
  sortSelect.addEventListener('change', fetchRestaurants);
  cuisineSelect.addEventListener('change', fetchRestaurants);
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') fetchRestaurants();
  });
  cityInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') fetchRestaurants();
  });

  // Initial Load
  fetchRestaurants();
});
