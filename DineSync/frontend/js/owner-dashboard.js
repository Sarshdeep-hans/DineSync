/**
 * DineSync - Restaurant Owner Dashboard Logic
 */

document.addEventListener('DOMContentLoaded', async () => {
  renderNavbar('dashboard');

  const user = auth.getUser();
  if (!auth.isAuthenticated() || !user || (user.role !== 'owner' && user.role !== 'admin')) {
    toast.show('Access restricted to Restaurant Owners and Administrators', 'error');
    window.location.href = '/pages/login.html';
    return;
  }

  // State
  let restaurant = null;
  let reservations = [];
  let menuItems = [];
  let tables = [];
  let pendingRejectResId = null;

  // DOM Elements
  const restNameTitle = document.getElementById('restNameTitle');
  const restSubInfo = document.getElementById('restSubInfo');
  const statusAlertContainer = document.getElementById('statusAlertContainer');
  const headerActions = document.getElementById('headerActions');

  const metricBookings = document.getElementById('metricBookings');
  const metricPendingBookings = document.getElementById('metricPendingBookings');
  const metricTables = document.getElementById('metricTables');
  const metricCapacity = document.getElementById('metricCapacity');

  // Tab switcher
  document.querySelectorAll('.tabs-nav .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tabs-nav .tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPane = document.getElementById(btn.dataset.tab);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  // -------------------------------------------------------------------------
  // 1. Fetch Owner's Restaurant
  // -------------------------------------------------------------------------
  const loadRestaurant = async () => {
    try {
      const response = await apiClient.get('/restaurants/owner/my-restaurant');
      restaurant = response.data?.restaurant;

      if (!restaurant) {
        renderNoRestaurantState();
        return;
      }

      restNameTitle.textContent = restaurant.name;
      restSubInfo.textContent = `${restaurant.address?.city || 'City Center'} • ${restaurant.cuisine.join(', ')}`;

      if (restaurant.approvalStatus === 'approved') {
        headerActions.innerHTML = `
          <a href="/pages/restaurant.html?id=${restaurant._id}" class="btn btn-outline btn-sm" target="_blank">
            🔗 Public Listing &rarr;
          </a>
        `;
      }

      renderStatusAlert();
      populateProfileForm();

      // Load sub-resources
      await Promise.all([loadReservations(), loadMenu(), loadTables()]);
    } catch (err) {
      statusAlertContainer.innerHTML = `
        <div class="status-alert rejected">
          <div>⚠️ Error loading restaurant data: ${err.message}</div>
        </div>
      `;
    }
  };

  const renderNoRestaurantState = () => {
    statusAlertContainer.innerHTML = `
      <div class="status-alert none">
        <div>
          <strong>🚀 Get Started on DineSync:</strong> You haven't registered your restaurant profile yet.
        </div>
        <button id="quickCreateRestBtn" class="btn btn-primary btn-sm">Create Restaurant Now</button>
      </div>
    `;

    document.getElementById('quickCreateRestBtn')?.addEventListener('click', () => {
      // Switch to profile tab
      document.querySelector('[data-tab="tabProfile"]').click();
    });
  };

  const renderStatusAlert = () => {
    const status = restaurant.approvalStatus;

    if (status === 'approved') {
      statusAlertContainer.innerHTML = `
        <div class="status-alert approved">
          <div>
            <strong>✓ Restaurant Approved & Published:</strong> Your restaurant is live in the public directory and can receive customer reservations.
          </div>
          <span class="badge badge-approved">Live & Active</span>
        </div>
      `;
    } else if (status === 'pending') {
      statusAlertContainer.innerHTML = `
        <div class="status-alert pending">
          <div>
            <strong>⏳ Pending Administrator Approval:</strong> Your restaurant profile is in the platform administrator verification queue.
            Once approved, it will be published to customers.
          </div>
          <span class="badge badge-pending">Under Review</span>
        </div>
      `;
    } else if (status === 'rejected') {
      statusAlertContainer.innerHTML = `
        <div class="status-alert rejected">
          <div>
            <strong>✕ Application Rejected by Platform Admin:</strong>
            ${restaurant.rejectionReason ? `"${restaurant.rejectionReason}"` : 'Please verify details and re-submit.'}
          </div>
          <button id="resubmitApprovalBtn" class="btn btn-primary btn-sm">Re-Submit for Approval</button>
        </div>
      `;

      document.getElementById('resubmitApprovalBtn')?.addEventListener('click', async () => {
        try {
          await apiClient.post(`/restaurants/${restaurant._id}/submit-approval`, {});
          toast.show('Restaurant re-submitted for admin review!', 'success');
          loadRestaurant();
        } catch (err) {
          toast.show(err.message, 'error');
        }
      });
    }
  };

  // -------------------------------------------------------------------------
  // 2. Reservations Management
  // -------------------------------------------------------------------------
  const loadReservations = async () => {
    const container = document.getElementById('ownerReservationsContainer');
    try {
      const statusFilter = document.getElementById('resFilterStatus').value;
      const params = statusFilter !== 'ALL' ? { status: statusFilter } : null;

      const response = await apiClient.get(`/reservations/restaurant/${restaurant._id}`, params);
      reservations = response.data?.reservations || [];

      // Update metrics
      metricBookings.textContent = reservations.length;
      metricPendingBookings.textContent = reservations.filter((r) => r.status === 'pending').length;

      renderReservationsTable();
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
    }
  };

  const renderReservationsTable = () => {
    const container = document.getElementById('ownerReservationsContainer');

    if (reservations.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📅</div>
          <h3 class="empty-title">No Reservations Found</h3>
          <p>There are no customer reservations currently matching this status.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Guest Info</th>
            <th>Reservation Date & Time</th>
            <th>Party Size</th>
            <th>Allocated Table</th>
            <th>Special Notes</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${reservations
            .map((res) => {
              const custName = res.customer?.name || 'Customer';
              const custPhone = res.customer?.phone || res.customer?.email || 'N/A';
              const isPending = res.status === 'pending';

              let statusBadgeClass = 'badge-pending';
              if (res.status === 'confirmed' || res.status === 'completed') statusBadgeClass = 'badge-approved';
              if (res.status === 'cancelled' || res.status === 'rejected') statusBadgeClass = 'badge-rejected';

              const tableName = res.table
                ? `Table ${res.table.tableNumber} (${res.table.location || 'Indoor'})`
                : '<span style="color: var(--accent-gold);">Auto-allocating</span>';

              return `
                <tr>
                  <td>
                    <strong>${custName}</strong><br>
                    <span style="font-size: 0.8rem; color: var(--text-dim);">${custPhone}</span>
                  </td>
                  <td>
                    <strong>${formatDate(res.reservationDate)}</strong><br>
                    <span style="font-size: 0.85rem; color: var(--text-muted);">${formatTime(res.reservationTime)}</span>
                  </td>
                  <td><strong>${res.guestCount}</strong> Guests</td>
                  <td>${tableName}</td>
                  <td style="max-width: 180px; font-size: 0.82rem; color: var(--text-muted);">
                    ${res.specialRequests || '—'}
                  </td>
                  <td>
                    <span class="badge ${statusBadgeClass}">${res.status}</span>
                    ${res.rejectionReason ? `<div style="font-size: 0.72rem; color: #f87171; margin-top: 4px;">Note: ${res.rejectionReason}</div>` : ''}
                  </td>
                  <td>
                    ${
                      isPending
                        ? `
                      <div style="display: flex; gap: 6px;">
                        <button class="btn btn-success btn-sm confirm-res-btn" data-id="${res._id}">
                          ✓ Confirm
                        </button>
                        <button class="btn btn-danger btn-sm reject-res-btn" data-id="${res._id}">
                          ✕ Decline
                        </button>
                      </div>
                    `
                        : `<span style="font-size: 0.8rem; color: var(--text-dim);">${res.status.toUpperCase()}</span>`
                    }
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;

    // Confirm booking event
    document.querySelectorAll('.confirm-res-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        try {
          await apiClient.patch(`/reservations/${btn.dataset.id}/status`, { status: 'confirmed' });
          toast.show('Reservation confirmed successfully!', 'success');
          loadReservations();
        } catch (err) {
          toast.show(err.message, 'error');
          btn.disabled = false;
        }
      });
    });

    // Decline / Reject booking modal event
    document.querySelectorAll('.reject-res-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        pendingRejectResId = btn.dataset.id;
        document.getElementById('rejectModal').classList.add('open');
      });
    });
  };

  document.getElementById('resFilterStatus').addEventListener('change', loadReservations);

  // Reject modal actions
  const closeRejectModal = () => {
    document.getElementById('rejectModal').classList.remove('open');
    pendingRejectResId = null;
    document.getElementById('rejectionReasonInput').value = '';
  };

  document.getElementById('closeRejectModal').addEventListener('click', closeRejectModal);
  document.getElementById('abortRejectBtn').addEventListener('click', closeRejectModal);

  document.getElementById('confirmRejectBtn').addEventListener('click', async () => {
    if (!pendingRejectResId) return;

    const reason = document.getElementById('rejectionReasonInput').value.trim();
    try {
      await apiClient.patch(`/reservations/${pendingRejectResId}/status`, {
        status: 'rejected',
        rejectionReason: reason || 'Declined by restaurant management'
      });
      toast.show('Reservation declined', 'info');
      closeRejectModal();
      loadReservations();
    } catch (err) {
      toast.show(err.message, 'error');
    }
  });

  // -------------------------------------------------------------------------
  // 3. Menu Items CRUD
  // -------------------------------------------------------------------------
  const loadMenu = async () => {
    const container = document.getElementById('ownerMenuContainer');
    try {
      const response = await apiClient.get(`/menu/restaurant/${restaurant._id}`);
      menuItems = response.data?.menuItems || [];
      renderMenuTable();
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
    }
  };

  const renderMenuTable = () => {
    const container = document.getElementById('ownerMenuContainer');

    if (menuItems.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🍲</div>
          <h3 class="empty-title">Menu is Empty</h3>
          <p>Add your signature dishes so diners can explore your culinary offerings.</p>
          <button id="addFirstDishBtn" class="btn btn-primary btn-sm" style="margin-top: 14px;">+ Add First Dish</button>
        </div>
      `;
      document.getElementById('addFirstDishBtn')?.addEventListener('click', openMenuModal);
      return;
    }

    container.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Dish</th>
            <th>Category</th>
            <th>Price</th>
            <th>Dietary</th>
            <th>Availability</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${menuItems
            .map((item) => {
              const img = item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=120&q=80';
              return `
                <tr>
                  <td>
                    <div style="display: flex; align-items: center; gap: 12px;">
                      <img src="${img}" alt="${item.name}" style="width: 44px; height: 44px; border-radius: var(--radius-sm); object-fit: cover;">
                      <div>
                        <strong>${item.name}</strong>
                        ${item.isChefSpecial ? ' <span style="color: var(--primary); font-size: 0.8rem;">⭐ Chef Special</span>' : ''}
                        <div style="font-size: 0.78rem; color: var(--text-dim); max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                          ${item.description || ''}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td><span class="cuisine-tag">${item.category}</span></td>
                  <td><strong>${formatCurrency(item.price)}</strong></td>
                  <td>${item.dietaryType}</td>
                  <td>
                    <label class="toggle-switch">
                      <input type="checkbox" class="toggle-avail-input" data-id="${item._id}" ${item.isAvailable ? 'checked' : ''}>
                      <span class="slider"></span>
                    </label>
                  </td>
                  <td>
                    <div style="display: flex; gap: 6px;">
                      <button class="btn btn-outline btn-sm edit-dish-btn" data-id="${item._id}">Edit</button>
                      <button class="btn btn-danger btn-sm delete-dish-btn" data-id="${item._id}">Delete</button>
                    </div>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;

    // Toggle availability
    document.querySelectorAll('.toggle-avail-input').forEach((input) => {
      input.addEventListener('change', async () => {
        try {
          const res = await apiClient.patch(`/menu/${input.dataset.id}/toggle-availability`);
          toast.show(res.message, 'success');
        } catch (err) {
          toast.show(err.message, 'error');
          input.checked = !input.checked;
        }
      });
    });

    // Delete dish
    document.querySelectorAll('.delete-dish-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Are you sure you want to remove this dish from your menu?')) return;
        try {
          await apiClient.delete(`/menu/${btn.dataset.id}`);
          toast.show('Dish removed successfully', 'info');
          loadMenu();
        } catch (err) {
          toast.show(err.message, 'error');
        }
      });
    });

    // Edit dish
    document.querySelectorAll('.edit-dish-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = menuItems.find((m) => m._id === btn.dataset.id);
        if (item) openMenuModal(item);
      });
    });
  };

  // Menu Modal Handling
  const menuModal = document.getElementById('menuModal');
  const menuItemForm = document.getElementById('menuItemForm');
  const editMenuItemId = document.getElementById('editMenuItemId');

  const openMenuModal = (item = null) => {
    menuItemForm.reset();
    if (item && item._id) {
      document.getElementById('menuModalTitle').textContent = 'Edit Menu Item';
      editMenuItemId.value = item._id;
      document.getElementById('dishName').value = item.name;
      document.getElementById('dishDescription').value = item.description || '';
      document.getElementById('dishCategory').value = item.category;
      document.getElementById('dishPrice').value = item.price;
      document.getElementById('dishDietary').value = item.dietaryType;
      document.getElementById('dishChefSpecial').checked = !!item.isChefSpecial;
    } else {
      document.getElementById('menuModalTitle').textContent = 'Add Menu Item';
      editMenuItemId.value = '';
    }
    menuModal.classList.add('open');
  };

  const closeMenuModalFunc = () => {
    menuModal.classList.remove('open');
    menuItemForm.reset();
  };

  document.getElementById('addMenuItemBtn').addEventListener('click', () => openMenuModal());
  document.getElementById('closeMenuModal').addEventListener('click', closeMenuModalFunc);
  document.getElementById('cancelMenuModalBtn').addEventListener('click', closeMenuModalFunc);

  menuItemForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const saveBtn = document.getElementById('saveMenuBtn');
    saveBtn.disabled = true;

    try {
      const formData = new FormData();
      formData.append('name', document.getElementById('dishName').value.trim());
      formData.append('description', document.getElementById('dishDescription').value.trim());
      formData.append('category', document.getElementById('dishCategory').value);
      formData.append('price', document.getElementById('dishPrice').value);
      formData.append('dietaryType', document.getElementById('dishDietary').value);
      formData.append('isChefSpecial', document.getElementById('dishChefSpecial').checked);

      const fileInput = document.getElementById('dishImageFile');
      if (fileInput.files[0]) {
        formData.append('image', fileInput.files[0]);
      }

      const itemId = editMenuItemId.value;
      if (itemId) {
        await apiClient.put(`/menu/${itemId}`, formData, true);
        toast.show('Menu item updated successfully', 'success');
      } else {
        await apiClient.post(`/menu/restaurant/${restaurant._id}`, formData, true);
        toast.show('Menu item added successfully', 'success');
      }

      closeMenuModalFunc();
      loadMenu();
    } catch (err) {
      toast.show(err.message, 'error');
    } finally {
      saveBtn.disabled = false;
    }
  });

  // -------------------------------------------------------------------------
  // 4. Seating & Table Configuration
  // -------------------------------------------------------------------------
  const loadTables = async () => {
    const container = document.getElementById('ownerTablesContainer');
    try {
      const response = await apiClient.get(`/tables/restaurant/${restaurant._id}`);
      tables = response.data?.tables || [];

      // Update metrics
      metricTables.textContent = tables.length;
      metricCapacity.textContent = tables.reduce((acc, t) => acc + (t.capacity || 0), 0);

      renderTablesTable();
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
    }
  };

  const renderTablesTable = () => {
    const container = document.getElementById('ownerTablesContainer');

    if (tables.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🪑</div>
          <h3 class="empty-title">No Tables Configured</h3>
          <p>Add dining tables with capacity and locations so customers can be accommodated.</p>
          <button id="addFirstTableBtn" class="btn btn-primary btn-sm" style="margin-top: 14px;">+ Add First Table</button>
        </div>
      `;
      document.getElementById('addFirstTableBtn')?.addEventListener('click', () => openTableModal());
      return;
    }

    container.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Table Identifier</th>
            <th>Guest Capacity</th>
            <th>Dining Zone</th>
            <th>Notes</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${tables
            .map((t) => {
              return `
                <tr>
                  <td><strong>Table ${t.tableNumber}</strong></td>
                  <td><strong>${t.capacity}</strong> Guests</td>
                  <td><span class="cuisine-tag">${t.location || 'Indoor'}</span></td>
                  <td style="color: var(--text-muted); font-size: 0.85rem;">${t.description || '—'}</td>
                  <td>
                    <button class="btn btn-danger btn-sm delete-table-btn" data-id="${t._id}">Delete</button>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;

    document.querySelectorAll('.delete-table-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Are you sure you want to delete this table?')) return;
        try {
          await apiClient.delete(`/tables/${btn.dataset.id}`);
          toast.show('Table deleted successfully', 'info');
          loadTables();
        } catch (err) {
          toast.show(err.message, 'error');
        }
      });
    });
  };

  // Table Modal Handling
  const tableModal = document.getElementById('tableModal');
  const tableForm = document.getElementById('tableForm');

  const openTableModal = () => {
    tableForm.reset();
    tableModal.classList.add('open');
  };

  const closeTableModalFunc = () => {
    tableModal.classList.remove('open');
    tableForm.reset();
  };

  document.getElementById('addTableBtn').addEventListener('click', openTableModal);
  document.getElementById('closeTableModal').addEventListener('click', closeTableModalFunc);
  document.getElementById('cancelTableModalBtn').addEventListener('click', closeTableModalFunc);

  tableForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const saveBtn = document.getElementById('saveTableBtn');
    saveBtn.disabled = true;

    try {
      const payload = {
        tableNumber: document.getElementById('tableNumber').value.trim(),
        capacity: Number(document.getElementById('tableCapacity').value),
        location: document.getElementById('tableLocation').value,
        description: document.getElementById('tableDescription').value.trim()
      };

      await apiClient.post(`/tables/restaurant/${restaurant._id}`, payload);
      toast.show('Table configured successfully', 'success');
      closeTableModalFunc();
      loadTables();
    } catch (err) {
      toast.show(err.message, 'error');
    } finally {
      saveBtn.disabled = false;
    }
  });

  // -------------------------------------------------------------------------
  // 5. Restaurant Profile & Multer Uploads
  // -------------------------------------------------------------------------
  const populateProfileForm = () => {
    if (!restaurant) return;
    document.getElementById('profName').value = restaurant.name || '';
    document.getElementById('profDescription').value = restaurant.description || '';
    document.getElementById('profCuisine').value = Array.isArray(restaurant.cuisine) ? restaurant.cuisine.join(', ') : restaurant.cuisine;
    document.getElementById('profPriceRange').value = restaurant.priceRange || '$$';
    document.getElementById('profStreet').value = restaurant.address?.street || '';
    document.getElementById('profCity').value = restaurant.address?.city || '';
    document.getElementById('profState').value = restaurant.address?.state || '';
    document.getElementById('profPhone').value = restaurant.contact?.phone || '';
    document.getElementById('profEmail').value = restaurant.contact?.email || '';
    document.getElementById('profOpenTime').value = restaurant.operatingHours?.open || '11:00';
    document.getElementById('profCloseTime').value = restaurant.operatingHours?.close || '23:00';
  };

  document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const saveBtn = document.getElementById('saveProfileBtn');
    saveBtn.disabled = true;

    try {
      const payload = {
        name: document.getElementById('profName').value.trim(),
        description: document.getElementById('profDescription').value.trim(),
        cuisine: document.getElementById('profCuisine').value.split(',').map((c) => c.trim()).filter(Boolean),
        priceRange: document.getElementById('profPriceRange').value,
        address: {
          street: document.getElementById('profStreet').value.trim(),
          city: document.getElementById('profCity').value.trim(),
          state: document.getElementById('profState').value.trim()
        },
        contact: {
          phone: document.getElementById('profPhone').value.trim(),
          email: document.getElementById('profEmail').value.trim()
        },
        operatingHours: {
          open: document.getElementById('profOpenTime').value.trim(),
          close: document.getElementById('profCloseTime').value.trim()
        }
      };

      if (restaurant && restaurant._id) {
        await apiClient.put(`/restaurants/${restaurant._id}`, payload);
        toast.show('Profile updated successfully', 'success');
      } else {
        await apiClient.post('/restaurants', payload);
        toast.show('Restaurant profile created and submitted for approval!', 'success');
      }
      loadRestaurant();
    } catch (err) {
      toast.show(err.message, 'error');
    } finally {
      saveBtn.disabled = false;
    }
  });

  // Media upload handler (Multer)
  document.getElementById('mediaUploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!restaurant) {
      toast.show('Please create your restaurant profile first', 'warning');
      return;
    }

    const logoInput = document.getElementById('restaurantLogoFile');
    const imagesInput = document.getElementById('restaurantImagesFiles');

    if (!logoInput.files[0] && imagesInput.files.length === 0) {
      toast.show('Please select a logo or photo to upload', 'warning');
      return;
    }

    const uploadBtn = document.getElementById('uploadMediaBtn');
    uploadBtn.disabled = true;
    uploadBtn.textContent = 'Uploading...';

    try {
      const formData = new FormData();
      if (logoInput.files[0]) {
        formData.append('logo', logoInput.files[0]);
      }
      for (let i = 0; i < imagesInput.files.length; i++) {
        formData.append('images', imagesInput.files[i]);
      }

      await apiClient.post(`/restaurants/${restaurant._id}/media`, formData, true);
      toast.show('Media uploaded successfully via Multer', 'success');
      logoInput.value = '';
      imagesInput.value = '';
      loadRestaurant();
    } catch (err) {
      toast.show(err.message, 'error');
    } finally {
      uploadBtn.disabled = false;
      uploadBtn.textContent = 'Upload Photos';
    }
  });

  // Initial load
  await loadRestaurant();
});
