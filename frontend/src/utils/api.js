// API Client Wrapper using native fetch

const TOKEN_KEY = 'phishguard_auth_token';

const api = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token) => localStorage.setItem(TOKEN_KEY, token),
  removeToken: () => localStorage.removeItem(TOKEN_KEY),

  request: async (endpoint, options = {}) => {
    const token = api.getToken();
    
    // Set headers
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers,
    };

    if (options.body && typeof options.body === 'object') {
      config.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(endpoint, config);
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        // Handle token expiration/invalid token (401 Unauthorized)
        if (response.status === 401) {
          api.removeToken();
          // Optionally trigger redirection or reload
          if (window.location.pathname !== '/login' && window.location.pathname !== '/' && window.location.pathname !== '/register') {
            window.location.href = '/login?expired=true';
          }
        }
        throw new Error(data.message || `Request failed with status ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API request error on ${endpoint}:`, error);
      throw error;
    }
  },

  get: (endpoint, options = {}) => {
    return api.request(endpoint, { ...options, method: 'GET' });
  },

  post: (endpoint, body, options = {}) => {
    return api.request(endpoint, { ...options, method: 'POST', body });
  },

  delete: (endpoint, options = {}) => {
    return api.request(endpoint, { ...options, method: 'DELETE' });
  }
};

export default api;
