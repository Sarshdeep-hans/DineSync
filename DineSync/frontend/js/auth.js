/**
 * DineSync - Authentication & Account Script
 */

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();

  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const authAlert = document.getElementById('authAlert');

  const showAlert = (message, type = 'error') => {
    if (!authAlert) return;
    authAlert.style.display = 'block';
    if (type === 'error') {
      authAlert.style.backgroundColor = 'rgba(239, 68, 68, 0.15)';
      authAlert.style.color = '#f87171';
      authAlert.style.border = '1px solid rgba(239, 68, 68, 0.3)';
    } else {
      authAlert.style.backgroundColor = 'rgba(16, 185, 129, 0.15)';
      authAlert.style.color = '#34d399';
      authAlert.style.border = '1px solid rgba(16, 185, 129, 0.3)';
    }
    authAlert.textContent = message;
  };

  // Helper to determine destination dashboard
  const redirectByRole = (user) => {
    const urlParams = new URLSearchParams(window.location.search);
    const redirectUrl = urlParams.get('redirect');

    if (redirectUrl) {
      window.location.href = redirectUrl;
      return;
    }

    if (user.role === 'admin') {
      window.location.href = '/pages/admin-dashboard.html';
    } else if (user.role === 'owner') {
      window.location.href = '/pages/owner-dashboard.html';
    } else {
      window.location.href = '/pages/customer-dashboard.html';
    }
  };

  // -------------------------------------------------------------------------
  // LOGIN FORM HANDLER
  // -------------------------------------------------------------------------
  if (loginForm) {
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const loginBtn = document.getElementById('loginBtn');

    // Quick-Fill Demo Buttons
    document.querySelectorAll('.quick-creds-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        emailInput.value = btn.dataset.email;
        passwordInput.value = btn.dataset.pass;
        toast.show(`Loaded credentials for ${btn.dataset.role}`, 'info');
      });
    });

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      authAlert.style.display = 'none';

      loginBtn.disabled = true;
      loginBtn.innerHTML = `<span class="spinner" style="width: 16px; height: 16px;"></span> Signing in...`;

      try {
        const response = await apiClient.post('/auth/login', {
          email: emailInput.value.trim(),
          password: passwordInput.value
        });

        const { user, token } = response.data;
        auth.setAuth(user, token);
        toast.show(`Welcome back, ${user.name}!`, 'success');

        setTimeout(() => {
          redirectByRole(user);
        }, 500);
      } catch (err) {
        showAlert(err.message || 'Invalid credentials');
        toast.show(err.message || 'Login failed', 'error');
      } finally {
        loginBtn.disabled = false;
        loginBtn.innerHTML = 'Sign In';
      }
    });
  }

  // -------------------------------------------------------------------------
  // REGISTER FORM HANDLER
  // -------------------------------------------------------------------------
  if (registerForm) {
    const roleCustomerBtn = document.getElementById('roleCustomerBtn');
    const roleOwnerBtn = document.getElementById('roleOwnerBtn');
    const selectedRoleInput = document.getElementById('selectedRole');
    const regBtn = document.getElementById('registerBtn');

    const nameInput = document.getElementById('regName');
    const emailInput = document.getElementById('regEmail');
    const phoneInput = document.getElementById('regPhone');
    const passwordInput = document.getElementById('regPassword');
    const confirmPasswordInput = document.getElementById('regConfirmPassword');

    // Role switcher
    roleCustomerBtn?.addEventListener('click', () => {
      roleCustomerBtn.classList.add('active');
      roleOwnerBtn.classList.remove('active');
      selectedRoleInput.value = 'customer';
    });

    roleOwnerBtn?.addEventListener('click', () => {
      roleOwnerBtn.classList.add('active');
      roleCustomerBtn.classList.remove('active');
      selectedRoleInput.value = 'owner';
    });

    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      authAlert.style.display = 'none';

      if (passwordInput.value !== confirmPasswordInput.value) {
        showAlert('Passwords do not match');
        return;
      }

      if (passwordInput.value.length < 6) {
        showAlert('Password must be at least 6 characters long');
        return;
      }

      regBtn.disabled = true;
      regBtn.innerHTML = `<span class="spinner" style="width: 16px; height: 16px;"></span> Creating account...`;

      try {
        const payload = {
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          phone: phoneInput.value.trim(),
          password: passwordInput.value,
          role: selectedRoleInput.value
        };

        const response = await apiClient.post('/auth/register', payload);
        const { user, token } = response.data;
        auth.setAuth(user, token);

        toast.show('Account created successfully!', 'success');

        setTimeout(() => {
          redirectByRole(user);
        }, 600);
      } catch (err) {
        showAlert(err.message || 'Failed to create account');
        toast.show(err.message || 'Registration failed', 'error');
      } finally {
        regBtn.disabled = false;
        regBtn.innerHTML = 'Create Account';
      }
    });
  }
});
