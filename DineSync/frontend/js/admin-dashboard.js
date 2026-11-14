/**
 * DineSync - Platform Administrator Portal Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  renderNavbar('dashboard');

  const user = auth.getUser();
  if (!auth.isAuthenticated() || !user || user.role !== 'admin') {
    toast.show('Access restricted to Platform Administrators only', 'error');
    window.location.href = '/pages/login.html';
    return;
  }

  // State
  let stats = null;
  let pendingRestaurants = [];
  let allRestaurants = [];
  let allUsers = [];
  let targetRejectRestId = null;

  // DOM Elements
  const statPendingRest = document.getElementById('statPendingRest');
  const statApprovedRest = document.getElementById('statApprovedRest');
  const statTotalUsers = document.getElementById('statTotalUsers');
  const statTotalBookings = document.getElementById('statTotalBookings');
  const queueBadge = document.getElementById('queueBadge');

  const pendingQueueContainer = document.getElementById('pendingQueueContainer');
  const allRestaurantsTableContainer = document.getElementById('allRestaurantsTableContainer');
  const usersTableContainer = document.getElementById('usersTableContainer');

  const allRestStatusFilter = document.getElementById('allRestStatusFilter');
  const userRoleFilter = document.getElementById('userRoleFilter');

  const adminRejectModal = document.getElementById('adminRejectModal');
  const closeAdminRejectModal = document.getElementById('closeAdminRejectModal');
  const abortAdminRejectBtn = document.getElementById('abortAdminRejectBtn');
  const confirmAdminRejectBtn = document.getElementById('confirmAdminRejectBtn');
  const adminRejectionReason = document.getElementById('adminRejectionReason');

  // Tab Switching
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
  // 1. Fetch Platform Stats
  // -------------------------------------------------------------------------
  const loadStats = async () => {
    try {
      const response = await apiClient.get('/admin/stats');
      stats = response.data;

      statPendingRest.textContent = stats.restaurants?.pending || 0;
      statApprovedRest.textContent = stats.restaurants?.approved || 0;
      statTotalUsers.textContent = stats.users?.total || 0;
      statTotalBookings.textContent = stats.reservations?.total || 0;
      queueBadge.textContent = stats.restaurants?.pending || 0;
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  // -------------------------------------------------------------------------
  // 2. Fetch & Render Pending Restaurant Applications Queue
  // -------------------------------------------------------------------------
  const loadPendingQueue = async () => {
    try {
      const response = await apiClient.get('/admin/restaurants/pending');
      pendingRestaurants = response.data?.restaurants || [];

      queueBadge.textContent = pendingRestaurants.length;
      renderPendingQueue();
    } catch (err) {
      pendingQueueContainer.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <p>Failed to load approval queue: ${err.message}</p>
        </div>
      `;
    }
  };

  const renderPendingQueue = () => {
    if (pendingRestaurants.length === 0) {
      pendingQueueContainer.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">✓</div>
          <h3 class="empty-title">Queue is Clear!</h3>
          <p>All restaurant registration applications have been reviewed and processed.</p>
        </div>
      `;
      return;
    }

    pendingQueueContainer.innerHTML = pendingRestaurants
      .map((r) => {
        const ownerName = r.owner?.name || 'Owner';
        const ownerEmail = r.owner?.email || 'N/A';
        const ownerPhone = r.owner?.phone || r.contact?.phone || 'N/A';
        const cuisineStr = Array.isArray(r.cuisine) ? r.cuisine.join(', ') : r.cuisine;
        const address = `${r.address?.city || 'City'}, ${r.address?.street || ''}`;
        const hours = r.operatingHours ? `${formatTime(r.operatingHours.open)} - ${formatTime(r.operatingHours.close)}` : '10:00 - 22:00';

        return `
          <div class="restaurant-card" style="border: 1px solid rgba(245, 158, 11, 0.3);">
            <div class="card-body">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                <h4 style="font-size: 1.25rem; font-weight: 700;">${r.name}</h4>
                <span class="badge badge-pending">Pending Review</span>
              </div>
              <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 12px;">
                ${r.description}
              </p>
              <div style="background-color: var(--bg-surface); padding: 12px; border-radius: var(--radius-md); font-size: 0.82rem; margin-bottom: 16px; border: 1px solid var(--border-light);">
                <div style="margin-bottom: 4px;"><strong>Owner:</strong> ${ownerName} (${ownerEmail})</div>
                <div style="margin-bottom: 4px;"><strong>Phone:</strong> ${ownerPhone}</div>
                <div style="margin-bottom: 4px;"><strong>Location:</strong> ${address}</div>
                <div style="margin-bottom: 4px;"><strong>Cuisine:</strong> ${cuisineStr}</div>
                <div><strong>Hours:</strong> ${hours}</div>
              </div>

              <div style="display: flex; gap: 10px; margin-top: auto;">
                <button class="btn btn-success btn-sm approve-rest-btn" data-id="${r._id}" style="flex: 1;">
                  ✓ Approve Restaurant
                </button>
                <button class="btn btn-danger btn-sm reject-rest-btn" data-id="${r._id}">
                  ✕ Reject
                </button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    // Approve Button Click
    document.querySelectorAll('.approve-rest-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        btn.textContent = 'Approving...';
        try {
          await apiClient.patch(`/admin/restaurants/${btn.dataset.id}/review`, {
            action: 'approve'
          });
          toast.show('Restaurant successfully approved and published to public directory!', 'success');
          await Promise.all([loadPendingQueue(), loadStats(), loadAllRestaurants()]);
        } catch (err) {
          toast.show(err.message, 'error');
          btn.disabled = false;
          btn.textContent = '✓ Approve Restaurant';
        }
      });
    });

    // Reject Button Click
    document.querySelectorAll('.reject-rest-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        targetRejectRestId = btn.dataset.id;
        adminRejectionReason.value = '';
        adminRejectModal.classList.add('open');
      });
    });
  };

  // Reject Modal Actions
  const hideRejectModal = () => {
    adminRejectModal.classList.remove('open');
    targetRejectRestId = null;
    adminRejectionReason.value = '';
  };

  closeAdminRejectModal.addEventListener('click', hideRejectModal);
  abortAdminRejectBtn.addEventListener('click', hideRejectModal);

  confirmAdminRejectBtn.addEventListener('click', async () => {
    if (!targetRejectRestId) return;

    confirmAdminRejectBtn.disabled = true;
    confirmAdminRejectBtn.textContent = 'Processing...';

    try {
      await apiClient.patch(`/admin/restaurants/${targetRejectRestId}/review`, {
        action: 'reject',
        rejectionReason: adminRejectionReason.value.trim() || 'Did not meet platform guidelines'
      });
      toast.show('Restaurant application rejected with remarks', 'info');
      hideRejectModal();
      await Promise.all([loadPendingQueue(), loadStats(), loadAllRestaurants()]);
    } catch (err) {
      toast.show(err.message, 'error');
    } finally {
      confirmAdminRejectBtn.disabled = false;
      confirmAdminRejectBtn.textContent = 'Confirm Rejection';
    }
  });

  // -------------------------------------------------------------------------
  // 3. All Restaurants Directory
  // -------------------------------------------------------------------------
  const loadAllRestaurants = async () => {
    try {
      const status = allRestStatusFilter.value;
      const params = status !== 'ALL' ? { status } : null;

      const response = await apiClient.get('/admin/restaurants', params);
      allRestaurants = response.data?.restaurants || [];

      renderAllRestaurantsTable();
    } catch (err) {
      allRestaurantsTableContainer.innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
    }
  };

  const renderAllRestaurantsTable = () => {
    if (allRestaurants.length === 0) {
      allRestaurantsTableContainer.innerHTML = `
        <div class="empty-state">
          <p>No restaurants found matching the filter.</p>
        </div>
      `;
      return;
    }

    allRestaurantsTableContainer.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Restaurant</th>
            <th>Owner</th>
            <th>City</th>
            <th>Approval Status</th>
            <th>Active Listing</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${allRestaurants
            .map((r) => {
              let badgeClass = 'badge-pending';
              if (r.approvalStatus === 'approved') badgeClass = 'badge-approved';
              if (r.approvalStatus === 'rejected') badgeClass = 'badge-rejected';

              return `
                <tr>
                  <td>
                    <strong>${r.name}</strong><br>
                    <span style="font-size: 0.78rem; color: var(--text-dim);">${Array.isArray(r.cuisine) ? r.cuisine.join(', ') : r.cuisine}</span>
                  </td>
                  <td>
                    ${r.owner?.name || 'Owner'}<br>
                    <span style="font-size: 0.78rem; color: var(--text-muted);">${r.owner?.email || 'N/A'}</span>
                  </td>
                  <td>${r.address?.city || 'N/A'}</td>
                  <td>
                    <span class="badge ${badgeClass}">${r.approvalStatus}</span>
                  </td>
                  <td>
                    ${
                      r.isActive
                        ? '<span class="badge badge-approved">Active</span>'
                        : '<span class="badge badge-rejected">Deactivated</span>'
                    }
                  </td>
                  <td>
                    <div style="display: flex; gap: 6px;">
                      <button class="btn btn-outline btn-sm toggle-rest-status-btn" data-id="${r._id}">
                        ${r.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      ${
                        r.approvalStatus === 'approved'
                          ? `<a href="/pages/restaurant.html?id=${r._id}" class="btn btn-outline btn-sm" target="_blank">View</a>`
                          : ''
                      }
                    </div>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;

    document.querySelectorAll('.toggle-rest-status-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await apiClient.patch(`/admin/restaurants/${btn.dataset.id}/toggle-status`);
          toast.show('Restaurant listing status toggled', 'success');
          loadAllRestaurants();
        } catch (err) {
          toast.show(err.message, 'error');
        }
      });
    });
  };

  allRestStatusFilter.addEventListener('change', loadAllRestaurants);

  // -------------------------------------------------------------------------
  // 4. User Directory
  // -------------------------------------------------------------------------
  const loadUsers = async () => {
    try {
      const role = userRoleFilter.value;
      const params = role !== 'ALL' ? { role } : null;

      const response = await apiClient.get('/admin/users', params);
      allUsers = response.data?.users || [];

      renderUsersTable();
    } catch (err) {
      usersTableContainer.innerHTML = `<div class="empty-state"><p>${err.message}</p></div>`;
    }
  };

  const renderUsersTable = () => {
    if (allUsers.length === 0) {
      usersTableContainer.innerHTML = `<div class="empty-state"><p>No users found matching filter.</p></div>`;
      return;
    }

    usersTableContainer.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Role</th>
            <th>Contact Phone</th>
            <th>Registered Date</th>
            <th>Account Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${allUsers
            .map((u) => {
              const isSelf = u._id === user.id || u._id === user._id;
              return `
                <tr>
                  <td>
                    <strong>${u.name}</strong><br>
                    <span style="font-size: 0.8rem; color: var(--text-muted);">${u.email}</span>
                  </td>
                  <td>
                    <span class="role-pill ${u.role}">${u.role}</span>
                  </td>
                  <td>${u.phone || '—'}</td>
                  <td>${formatDate(u.createdAt)}</td>
                  <td>
                    ${
                      u.isActive
                        ? '<span class="badge badge-approved">Active</span>'
                        : '<span class="badge badge-rejected">Suspended</span>'
                    }
                  </td>
                  <td>
                    ${
                      isSelf
                        ? '<span style="color: var(--text-dim); font-size: 0.8rem;">Current Admin</span>'
                        : `
                      <button class="btn btn-outline btn-sm toggle-user-status-btn" data-id="${u._id}">
                        ${u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    `
                    }
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;

    document.querySelectorAll('.toggle-user-status-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await apiClient.patch(`/admin/users/${btn.dataset.id}/toggle-status`);
          toast.show('User status updated successfully', 'success');
          loadUsers();
        } catch (err) {
          toast.show(err.message, 'error');
        }
      });
    });
  };

  userRoleFilter.addEventListener('change', loadUsers);

  // Initial load
  await Promise.all([loadStats(), loadPendingQueue(), loadAllRestaurants(), loadUsers()]);
});
