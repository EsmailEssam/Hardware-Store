const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Validate API configuration
if (!import.meta.env.VITE_API_BASE_URL) {
  console.warn('VITE_API_SECURE_URL is not configured.');
}

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    console.log('API Service initialized with base URL:', this.baseURL);
  }

  async _handleResponse(response) {
    if (!response.ok) {
      let errorMessage = 'Request failed';
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.signal || errorMessage;
      } catch (e) {
        errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }
    return response.json();
  }
  // Voice API endpoints
  async getVoiceToken() {
    const response = await fetch(`${this.baseURL}/api/voice/getToken`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    return this._handleResponse(response);
  }

  // Products API endpoints
  async getProducts(filters = {}) {
    const params = new URLSearchParams();
    if (filters.type) params.append('type', filters.type);
    if (filters.search) params.append('search', filters.search);
    if (filters.brand) params.append('brand', filters.brand);
    if (filters.min_price) params.append('min_price', filters.min_price);
    if (filters.max_price) params.append('max_price', filters.max_price);
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.offset) params.append('offset', filters.offset);
    
    const url = `${this.baseURL}/api/products${params.toString() ? '?' + params.toString() : ''}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return this._handleResponse(response);
  }

  async getProductById(productId) {
    const response = await fetch(`${this.baseURL}/api/products/${productId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return this._handleResponse(response);
  }

  async getProductTypes() {
    const response = await fetch(`${this.baseURL}/api/products/types/list`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return this._handleResponse(response);
  }

  async getBrands() {
    const response = await fetch(`${this.baseURL}/api/products/brands/list`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return this._handleResponse(response);
  }

}

export default new ApiService();
