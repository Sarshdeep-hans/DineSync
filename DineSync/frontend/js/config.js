/**
 * DineSync - Global API Client & Utilities
 */

const API_BASE = '/api';

// Authentication Storage Helper
const auth = {
  getUser: () => {
    try {
      const user = localStorage.getItem('dinesync_user');
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  },
  getToken: () => {
    return localStorage.getItem('dinesync_token');
  },
  setAuth: (user, token) => {
    localStorage.setItem('dinesync_user', JSON.stringify(user));
    localStorage.setItem('dinesync_token', token);
  },
  clearAuth: () => {
    localStorage.removeItem('dinesync_user');
    localStorage.removeItem('dinesync_token');
  },
  isAuthenticated: () => {
    return !!auth.getToken();
  },
  hasRole: (role) => {
    const user = auth.getUser();
    return user && user.role === role;
  },
  logout: () => {
    auth.clearAuth();
    toast.show('Logged out successfully', 'info');
    setTimeout(() => {
      window.location.href = '/pages/login.html';
    }, 400);
  }
};

// Centralized Toast Notification System
const toast = {
  show: (message, type = 'info') => {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toastEl = document.createElement('div');
    toastEl.className = `toast toast-${type}`;

    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };

    toastEl.innerHTML = `
      <span style="font-weight: 800; font-size: 1.1rem;">${icons[type] || '•'}</span>
      <span>${message}</span>
    `;

    container.appendChild(toastEl);

    setTimeout(() => {
      toastEl.style.opacity = '0';
      toastEl.style.transform = 'translateX(50px)';
      toastEl.style.transition = 'all 0.3s ease';
      setTimeout(() => toastEl.remove(), 300);
    }, 4000);
  }
};

// Standard HTTP Fetch API Client Wrapper
const apiClient = {
  request: async (endpoint, options = {}) => {
    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
    const token = auth.getToken();

    const headers = {
      ...(options.headers || {})
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Only set Content-Type to JSON if not uploading FormData
    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      const data = await response.json().catch(() => ({
        success: false,
        message: 'Non-JSON server response'
      }));

      // Handle 401 Unauthorized globally
      if (response.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
        auth.clearAuth();
        toast.show('Session expired. Please log in again.', 'warning');
        setTimeout(() => {
          window.location.href = '/pages/login.html';
        }, 1200);
        throw new Error(data.message || 'Session expired');
      }

      if (!response.ok) {
        const errorMsg = data.message || `Request failed with status ${response.status}`;
        const error = new Error(errorMsg);
        error.status = response.status;
        error.errors = data.errors;
        throw error;
      }

      return data;
    } catch (err) {
      throw err;
    }
  },

  get: (endpoint, params = null) => {
    let url = endpoint;
    if (params) {
      const query = new URLSearchParams();
      Object.keys(params).forEach((key) => {
        if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
          query.append(key, params[key]);
        }
      });
      const queryString = query.toString();
      if (queryString) url += `?${queryString}`;
    }
    return apiClient.request(url, { method: 'GET' });
  },

  post: (endpoint, body, isFormData = false) => {
    return apiClient.request(endpoint, {
      method: 'POST',
      body: isFormData ? body : JSON.stringify(body)
    });
  },

  put: (endpoint, body, isFormData = false) => {
    return apiClient.request(endpoint, {
      method: 'PUT',
      body: isFormData ? body : JSON.stringify(body)
    });
  },

  patch: (endpoint, body = {}) => {
    return apiClient.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body)
    });
  },

  delete: (endpoint) => {
    return apiClient.request(endpoint, { method: 'DELETE' });
  }
};

// Formatting utilities
const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  if (isNaN(h)) return timeStr;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${ampm}`;
};

const formatCurrency = (val) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(val || 0);
};

// Dynamic Navbar Renderer
const renderNavbar = (activePage = '') => {
  const navContainer = document.querySelector('.nav-container');
  if (!navContainer) return;

  const user = auth.getUser();
  const isLoggedIn = auth.isAuthenticated() && user;

  let dashboardUrl = '#';
  let dashboardLabel = 'Dashboard';

  if (isLoggedIn) {
    if (user.role === 'customer') {
      dashboardUrl = '/pages/customer-dashboard.html';
      dashboardLabel = 'My Reservations';
    } else if (user.role === 'owner') {
      dashboardUrl = '/pages/owner-dashboard.html';
      dashboardLabel = 'Restaurant Dashboard';
    } else if (user.role === 'admin') {
      dashboardUrl = '/pages/admin-dashboard.html';
      dashboardLabel = 'Admin Portal';
    }
  }

  navContainer.innerHTML = `
    <a href="/index.html" class="brand-logo">
      <div class="brand-icon">🍽️</div>
      <span>Dine<span class="sync">Sync</span></span>
    </a>

    <ul class="nav-links">
      <li><a href="/index.html" class="nav-link ${activePage === 'home' ? 'active' : ''}">Explore Restaurants</a></li>
      ${
        isLoggedIn
          ? `<li><a href="${dashboardUrl}" class="nav-link ${activePage === 'dashboard' ? 'active' : ''}">${dashboardLabel}</a></li>`
          : ''
      }
    </ul>

    <div class="nav-user">
      ${
        isLoggedIn
          ? `
          <div class="user-badge">
            <span>👤 ${user.name || 'User'}</span>
            <span class="role-pill ${user.role}">${user.role}</span>
          </div>
          <button id="logoutBtn" class="btn btn-outline btn-sm">Sign Out</button>
        `
          : `
          <a href="/pages/login.html" class="btn btn-outline btn-sm">Sign In</a>
          <a href="/pages/register.html" class="btn btn-primary btn-sm">Join DineSync</a>
        `
      }
    </div>
  `;

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => auth.logout());
  }
};
