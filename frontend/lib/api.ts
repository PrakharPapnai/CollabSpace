import axios from 'axios';

const API_BASE_URL = 'http://192.168.137.1:8000/api/v1';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to log API calls
apiClient.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Call: ${config.method?.toUpperCase()} ${config.url}`, config.data);
    return config;
  },
  (error) => {
    console.error('❌ API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ API Success: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(`❌ API Error: ${error.response?.status} ${error.config?.url}`, error.response?.data);
    
    if (error.code === 'ECONNREFUSED') {
      throw new Error('Backend server is not running. Please start your backend server on port 8000.');
    }
    
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || error.response.statusText || 'Request failed';
      throw new Error(`${message} (${error.response.status})`);
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('No response from server. Please check if backend is running.');
    } else {
      // Something else happened
      throw new Error(error.message || 'Unknown error occurred');
    }
  }
);

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export const api = {
  async request(endpoint: string, options: any = {}) {
    try {
      const response = await apiClient({
        url: endpoint,
        method: options.method || 'GET',
        data: options.body,
        headers: options.headers,
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  // Auth endpoints
  async login(username: string, password: string) {
    return this.request('/users/login', {
      method: 'POST',
      body: { username, password },
    });
  },

  async register(name: string, username: string, password: string) {
    return this.request('/users/register', {
      method: 'POST',
      body: { name, username, password },
    });
  },

  // Meeting endpoints
  async getMeetingHistory(token: string) {
    return await this.request(`/users/getUserHistory?token=${token}`);
  },

  async addToHistory(token: string, meetingCode: string) {
    return this.request('/users/addToHistory', {
      method: 'POST',
      body: { token, meeting_code: meetingCode },
    });
  },
};