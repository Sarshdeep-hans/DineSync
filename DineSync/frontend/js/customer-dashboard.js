/**
 * DineSync - Customer Dashboard Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  renderNavbar('dashboard');

  const user = auth.getUser();
  if (!auth.isAuthenticated() || !user) {
    window.location.href = '/pages/login.html';
    return;
  }

  // Update header info
  document.getElementById('userNameTitle').textContent = `Welcome back, ${user.name}`;
  document.getElementById('userEmailSub').textContent = `Account: ${user.email} • ${user.phone || 'No phone registered'}`;

  const listContainer = document.getElementById('reservationsListContainer');
  const statTotal = document.getElementById('statTotal');
  const statUpcoming = document.getElementById('statUpcoming');
  const statPending = document.getElementById('statPending');
  const statCancelled = document.getElementById('statCancelled');

  const cancelModal = document.getElementById('cancelModal');
  const cancelTargetInfo = document.getElementById('cancelTargetInfo');
  const closeCancelModal = document.getElementById('closeCancelModal');
  const abortCancelBtn = document.getElementById('abortCancelBtn');
  const confirmCancelBtn = document.getElementById('confirmCancelBtn');

  let allReservations = [];
  let currentFilter = 'ALL';
  let targetReservationId = null;

  const fetchReservations = async () => {
    try {
      const response = await apiClient.get('/reservations/my');
      allReservations = response.data?.reservations || [];

      // Calculate statistics
      const total = allReservations.length;
      const confirmed = allReservations.filter((r) => r.status === 'confirmed').length;
      const pending = allReservations.filter((r) => r.status === 'pending').length;
      const cancelled = allReservations.filter((r) => r.status === 'cancelled' || r.status === 'rejected').length;

      statTotal.textContent = total;
      statUpcoming.textContent = confirmed;
      statPending.textContent = pending;
      statCancelled.textContent = cancelled;

      renderReservations();
    } catch (err) {
      listContainer.innerHTML = `
        <div class="empty-state">
          <p>Failed to load reservations: ${err.message}</p>
        </div>
      `;
    }
  };

  const renderReservations = () => {
    const filtered = currentFilter === 'ALL'
      ? allReservations
      : allReservations.filter((r) => r.status === currentFilter);

    if (filtered.length === 0) {
      listContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📅</div>
          <h3 class="empty-title">No Reservations Found</h3>
          <p>You have no bookings matching the "${currentFilter}" filter.</p>
          <a href="/index.html" class="btn btn-primary btn-sm" style="margin-top: 14px;">Browse Restaurants</a>
        </div>
      `;
      return;
    }

    listContainer.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Restaurant</th>
            <th>Date & Time</th>
            <th>Party Size</th>
            <th>Allocated Table</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map((res) => {
              const restName = res.restaurant?.name || 'Restaurant';
              const restId = res.restaurant?._id;
              const isEligibleForCancel = res.status === 'pending' || res.status === 'confirmed';

              let statusBadgeClass = 'badge-pending';
              if (res.status === 'confirmed' || res.status === 'completed') statusBadgeClass = 'badge-approved';
              if (res.status === 'cancelled' || res.status === 'rejected') statusBadgeClass = 'badge-rejected';

              const tableName = res.table
                ? `Table ${res.table.tableNumber} (${res.table.location || 'Indoor'})`
                : '<span style="color: var(--text-dim);">Auto-assigned</span>';

              return `
                <tr>
                  <td>
                    <strong>${restName}</strong>
                    ${restId ? `<br><a href="/pages/restaurant.html?id=${restId}" style="font-size: 0.78rem; color: var(--primary);">View Details &rarr;</a>` : ''}
                  </td>
                  <td>
                    <strong>${formatDate(res.reservationDate)}</strong><br>
                    <span style="font-size: 0.85rem; color: var(--text-muted);">${formatTime(res.reservationTime)}</span>
                  </td>
                  <td>
                    ${res.guestCount} ${res.guestCount === 1 ? 'Guest' : 'Guests'}
                  </td>
                  <td>${tableName}</td>
                  <td>
                    <span class="badge ${statusBadgeClass}">
                      ${res.status}
                    </span>
                    ${res.rejectionReason ? `<div style="font-size: 0.75rem; color: #f87171; margin-top: 4px;">Reason: ${res.rejectionReason}</div>` : ''}
                  </td>
                  <td>
                    ${
                      isEligibleForCancel
                        ? `
                      <button class="btn btn-outline btn-sm cancel-booking-btn"
                        data-id="${res._id}"
                        data-rest="${restName}"
                        data-date="${res.reservationDate}"
                        data-time="${res.reservationTime}">
                        Cancel
                      </button>
                    `
                        : `<span style="color: var(--text-dim); font-size: 0.8rem;">No actions</span>`
                    }
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;

    // Attach cancel button listeners
    document.querySelectorAll('.cancel-booking-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        targetReservationId = btn.dataset.id;
        cancelTargetInfo.innerHTML = `
          <strong>${btn.dataset.rest}</strong><br>
          ${formatDate(btn.dataset.date)} at ${formatTime(btn.dataset.time)}
        `;
        cancelModal.classList.add('open');
      });
    });
  };

  // Status Filter tabs
  document.querySelectorAll('.tabs-nav .tab-btn').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tabs-nav .tab-btn').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      currentFilter = tab.dataset.status;
      renderReservations();
    });
  });

  // Cancel Modal Handlers
  const hideCancelModal = () => {
    cancelModal.classList.remove('open');
    targetReservationId = null;
  };

  closeCancelModal.addEventListener('click', hideCancelModal);
  abortCancelBtn.addEventListener('click', hideCancelModal);

  confirmCancelBtn.addEventListener('click', async () => {
    if (!targetReservationId) return;

    confirmCancelBtn.disabled = true;
    confirmCancelBtn.textContent = 'Cancelling...';

    try {
      await apiClient.patch(`/reservations/${targetReservationId}/cancel`);
      toast.show('Reservation cancelled successfully', 'info');
      hideCancelModal();
      await fetchReservations();
    } catch (err) {
      toast.show(err.message || 'Failed to cancel reservation', 'error');
    } finally {
      confirmCancelBtn.disabled = false;
      confirmCancelBtn.textContent = 'Yes, Cancel Booking';
    }
  });

  // Initial Load
  await fetchReservations();
});
