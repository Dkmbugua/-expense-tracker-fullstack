import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:5000/api";

// Token management utilities
export const getAccessToken = () => localStorage.getItem("access_token");
export const getRefreshToken = () => localStorage.getItem("refresh_token");
export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

export const clearAuthData = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
  delete axios.defaults.headers.common['Authorization'];
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!getAccessToken();
};

// Refresh access token
export const refreshAccessToken = async () => {
  try {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, {
      headers: {
        'Authorization': `Bearer ${refreshToken}`
      }
    });

    if (response.data.success) {
      localStorage.setItem("access_token", response.data.access_token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.access_token}`;
      return true;
    }
    return false;
  } catch (error) {
    clearAuthData();
    return false;
  }
};

// Logout user
export const logoutUser = async () => {
  try {
    const token = getAccessToken();
    if (token) {
      await axios.post(`${API_BASE_URL}/auth/logout`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
    }
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    clearAuthData();
  }
};

// Setup axios interceptors for automatic token refresh
export const setupAxiosInterceptors = () => {
  // Request interceptor to add token
  axios.interceptors.request.use(
    (config) => {
      const token = getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor for token refresh
  axios.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          return axios(originalRequest);
        } else {
          // Redirect to login if refresh fails
          window.location.href = '/login';
        }
      }

      return Promise.reject(error);
    }
  );
};

// Initialize authentication
export const initializeAuth = async () => {
  const token = getAccessToken();
  if (token) {
    // Test if token is valid by making a simple request
    try {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      await axios.get(`${API_BASE_URL}/auth/verify`);
    } catch (error) {
      // If token is invalid, clear auth data
      console.log('Token invalid, clearing auth data');
      clearAuthData();
    }
  }
  setupAxiosInterceptors();
};