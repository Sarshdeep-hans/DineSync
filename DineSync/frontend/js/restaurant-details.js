/**
 * DineSync - Restaurant Details, Menu Display & Reservation Handler
 */

document.addEventListener('DOMContentLoaded', async () => {
  renderNavbar();

  const urlParams = new URLSearchParams(window.location.search);
  const restaurantId = urlParams.get('id');

  if (!restaurantId) {
    toast.show('No restaurant selected', 'error');
    window.location.href = '/index.html';
    return;
  }

  const heroContainer = document.getElementById('restaurantHeroContent');
  const menuContainer = document.getElementById('menuItemsContainer');
  const menuCountBadge = document.getElementById('menuCountBadge');
  const categoryFilters = document.getElementById('menuCategoryFilter');
  const tablePreferenceSelect = document.getElementById('tablePreference');
  const reservationForm = document.getElementById('reservationForm');
  const bookingAlert = document.getElementById('bookingAlert');
  const submitBookingBtn = document.getElementById('submitBookingBtn');
  const successModal = document.getElementById('successModal');
  const successModalBody = document.getElementById('successModalBody');
  const closeSuccessModal = document.getElementById('closeSuccessModal');
  const viewReservationsBtn = document.getElementById('viewReservationsBtn');

  const resDateInput = document.getElementById('resDate');
  const resTimeInput = document.getElementById('resTime');
  const guestCountInput = document.getElementById('guestCount');
  const specialRequestsInput = document.getElementById('specialRequests');

  // Set minimum date to today
  const todayStr = new Date().toISOString().split('T')[0];
  resDateInput.min = todayStr;
  resDateInput.value = todayStr;
  resTimeInput.value = '19:00';

  let currentRestaurant = null;
  let allMenuItems = [];
  let activeCategory = 'ALL';

  // Fetch restaurant details
  const loadRestaurant = async () => {
    try {
      const response = await apiClient.get(`/restaurants/${restaurantId}`);
      currentRestaurant = response.data?.restaurant;

      if (!currentRestaurant) {
        throw new Error('Restaurant details not found');
      }

      document.title = `${currentRestaurant.name} — DineSync`;

      const cuisineList = Array.isArray(currentRestaurant.cuisine)
        ? currentRestaurant.cuisine
        : [currentRestaurant.cuisine];

      const cuisinePills = cuisineList
        .map((c) => `<span class="cuisine-tag" style="background-color: var(--primary-glow); color: var(--primary); font-weight: 600;">${c}</span>`)
        .join('');

      const hours = currentRestaurant.operatingHours
        ? `${formatTime(currentRestaurant.operatingHours.open)} - ${formatTime(currentRestaurant.operatingHours.close)}`
        : 'Hours on request';

      const daysOpen = currentRestaurant.operatingHours?.daysOpen
        ? currentRestaurant.operatingHours.daysOpen.join(', ')
        : 'Open Daily';

      const addressStr = [
        currentRestaurant.address?.street,
        currentRestaurant.address?.city,
        currentRestaurant.address?.state,
        currentRestaurant.address?.zipCode
      ].filter(Boolean).join(', ');

      heroContainer.innerHTML = `
        <div>
          <div style="display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap;">
            <span class="badge badge-approved">Approved Restaurant</span>
            <span class="badge" style="background-color: var(--bg-card);">${currentRestaurant.priceRange || '$$'}</span>
          </div>
          <h1 style="font-size: 2.4rem; font-weight: 800; margin-bottom: 10px;">${currentRestaurant.name}</h1>
          <div style="display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap;">
            ${cuisinePills}
          </div>
          <p style="color: var(--text-muted); font-size: 1rem; margin-bottom: 20px; line-height: 1.6;">
            ${currentRestaurant.description}
          </p>
          <div style="display: flex; gap: 24px; font-size: 0.88rem; color: var(--text-dim); flex-wrap: wrap;">
            <span>📍 ${addressStr || 'City Center'}</span>
            <span>📞 ${currentRestaurant.contact?.phone || 'Contact on booking'}</span>
            <span>⏰ ${hours}</span>
          </div>
        </div>
        <div style="background-color: var(--bg-card); padding: 20px; border-radius: var(--radius-lg); border: 1px solid var(--border-light);">
          <h4 style="margin-bottom: 10px; font-size: 1rem;">Operating Schedule</h4>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">
            <strong>Hours:</strong> ${hours}
          </p>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 12px;">
            <strong>Open Days:</strong> ${daysOpen}
          </p>
          <div style="border-top: 1px solid var(--border-light); padding-top: 10px; font-size: 0.82rem; color: var(--text-dim);">
            Total Capacity: ~${currentRestaurant.seatingCapacity || 30} seats
          </div>
        </div>
      `;
    } catch (err) {
      heroContainer.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3 class="empty-title">Restaurant Unavailable</h3>
          <p>${err.message}</p>
          <a href="/index.html" class="btn btn-outline btn-sm" style="margin-top: 14px;">Browse Other Restaurants</a>
        </div>
      `;
    }
  };

  // Fetch Menu Items
  const loadMenu = async () => {
    try {
      const response = await apiClient.get(`/menu/restaurant/${restaurantId}`);
      allMenuItems = response.data?.menuItems || [];
      menuCountBadge.textContent = `${allMenuItems.length} dishes`;
      renderMenuItems();
    } catch (err) {
      menuContainer.innerHTML = `
        <div class="empty-state">
          <p>Failed to load menu: ${err.message}</p>
        </div>
      `;
    }
  };

  // Render Menu Items based on active category
  const renderMenuItems = () => {
    const filtered = activeCategory === 'ALL'
      ? allMenuItems
      : allMenuItems.filter((item) => item.category === activeCategory);

    if (filtered.length === 0) {
      menuContainer.innerHTML = `
        <div class="empty-state">
          <p>No dishes available under category "${activeCategory}".</p>
        </div>
      `;
      return;
    }

    menuContainer.innerHTML = filtered
      .map((item) => {
        const dietClass = item.dietaryType === 'Veg' || item.dietaryType === 'Vegan' ? 'diet-veg' : 'diet-nonveg';
        const dietIcon = item.dietaryType === 'Veg' || item.dietaryType === 'Vegan' ? '🌱' : '🥩';
        const img = item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80';

        return `
          <div class="dish-card" style="${!item.isAvailable ? 'opacity: 0.6;' : ''}">
            <img src="${img}" alt="${item.name}" class="dish-img" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80'">
            <div class="dish-info">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
                <h4 style="font-size: 1.05rem; font-weight: 700;">${item.name}</h4>
                <span style="font-weight: 800; color: var(--accent-gold); font-size: 1.05rem;">
                  ${formatCurrency(item.price)}
                </span>
              </div>
              <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 8px;">
                ${item.description || 'Prepared fresh by the culinary brigade.'}
              </p>
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span class="diet-badge ${dietClass}">${dietIcon} ${item.dietaryType}</span>
                <span class="cuisine-tag">${item.category}</span>
                ${item.isChefSpecial ? '<span class="badge" style="background-color: rgba(245, 158, 11, 0.2); color: var(--primary);">⭐ Chef Special</span>' : ''}
                ${!item.isAvailable ? '<span class="badge badge-rejected" style="font-size: 0.72rem;">Sold Out Today</span>' : '<span class="badge badge-approved" style="font-size: 0.72rem;">Available</span>'}
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  };

  // Category filter clicks
  categoryFilters.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON') {
      categoryFilters.querySelectorAll('button').forEach((b) => b.classList.remove('active', 'btn-primary'));
      categoryFilters.querySelectorAll('button').forEach((b) => b.classList.add('btn-outline'));
      e.target.classList.remove('btn-outline');
      e.target.classList.add('active', 'btn-primary');

      activeCategory = e.target.dataset.category;
      renderMenuItems();
    }
  });

  // Handle Reservation Form Submit
  reservationForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Check if user is logged in
    if (!auth.isAuthenticated()) {
      toast.show('Please log in to complete your table reservation', 'warning');
      setTimeout(() => {
        window.location.href = `/pages/login.html?redirect=${encodeURIComponent(window.location.href)}`;
      }, 800);
      return;
    }

    bookingAlert.style.display = 'none';
    submitBookingBtn.disabled = true;
    submitBookingBtn.innerHTML = `<span class="spinner" style="width: 16px; height: 16px;"></span> Checking table availability...`;

    try {
      const payload = {
        restaurantId,
        reservationDate: resDateInput.value,
        reservationTime: resTimeInput.value,
        guestCount: Number(guestCountInput.value),
        tableId: tablePreferenceSelect.value || undefined,
        specialRequests: specialRequestsInput.value.trim()
      };

      const response = await apiClient.post('/reservations', payload);
      const resData = response.data?.reservation;

      // Show success modal
      successModalBody.innerHTML = `
        <div style="background-color: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: var(--radius-md); padding: 16px; margin-bottom: 20px;">
          <p style="font-size: 0.95rem; color: #34d399; margin-bottom: 4px;">
            <strong>Booking Ref:</strong> #${resData._id.slice(-6).toUpperCase()}
          </p>
          <p style="font-size: 0.88rem; color: var(--text-muted);">
            Your reservation has been recorded in the platform database with status <strong>${resData.status.toUpperCase()}</strong>.
          </p>
        </div>

        <div style="display: flex; flex-direction: column; gap: 12px; font-size: 0.92rem;">
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">
            <span style="color: var(--text-muted);">Restaurant:</span>
            <strong>${currentRestaurant.name}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">
            <span style="color: var(--text-muted);">Dining Date:</span>
            <strong>${formatDate(resData.reservationDate)}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">
            <span style="color: var(--text-muted);">Time Slot:</span>
            <strong>${formatTime(resData.reservationTime)}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">
            <span style="color: var(--text-muted);">Party Size:</span>
            <strong>${resData.guestCount} Guests</strong>
          </div>
          ${
            resData.table
              ? `
            <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">
              <span style="color: var(--text-muted);">Allocated Seating:</span>
              <strong>Table ${resData.table.tableNumber} (${resData.table.location || 'Indoor'})</strong>
            </div>
            `
              : ''
          }
        </div>
      `;

      successModal.classList.add('open');
      toast.show('Table reserved successfully!', 'success');
      reservationForm.reset();
      resDateInput.value = todayStr;
      resTimeInput.value = '19:00';
    } catch (err) {
      bookingAlert.style.display = 'block';
      bookingAlert.style.backgroundColor = 'rgba(239, 68, 68, 0.15)';
      bookingAlert.style.color = '#f87171';
      bookingAlert.style.border = '1px solid rgba(239, 68, 68, 0.3)';
      bookingAlert.textContent = `⚠️ ${err.message}`;
      toast.show(err.message, 'error');
    } finally {
      submitBookingBtn.disabled = false;
      submitBookingBtn.innerHTML = 'Confirm Table Reservation';
    }
  });

  // Modal actions
  closeSuccessModal.addEventListener('click', () => {
    successModal.classList.remove('open');
  });

  viewReservationsBtn.addEventListener('click', () => {
    window.location.href = '/pages/customer-dashboard.html';
  });

  // Initial loads
  await loadRestaurant();
  await loadMenu();
});
