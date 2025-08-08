import axios from "axios";
import { getApiUrl, getDebugMode, getEnvironmentConfig } from "../utils/env";
import { logger, withLogging } from "../utils/logger";
import { serializeError, getLogErrorMessage } from "../utils/errorUtils";

// Get configuration from environment
const config = getEnvironmentConfig();
const API_BASE_URL = config.apiUrl;
const DEBUG_MODE = config.debugMode;

// Initialize logger
logger.info('API_INIT', 'Initializing API service', {
  baseURL: API_BASE_URL,
  debugMode: DEBUG_MODE,
  environment: config.isProduction ? 'production' : 'development'
});

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Enhanced request interceptor
api.interceptors.request.use((config) => {
  const startTime = Date.now();
  
  // Log the request
  logger.logApiRequest(
    config.method?.toUpperCase() || 'UNKNOWN',
    config.url || '',
    config.data
  );

  const token = localStorage.getItem("authToken") || localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    logger.debug('API_AUTH', 'Added auth token to request', { url: config.url });
  } else {
    logger.debug('API_AUTH', 'No auth token available', { url: config.url });
  }

  // Add timing metadata
  (config as any).metadata = { startTime };

  return config;
}, (error) => {
  logger.error('API_REQUEST_ERROR', 'Request interceptor failed', {
    error: error.message,
    stack: error.stack
  });
  return Promise.reject(error);
});

// Enhanced response interceptor
api.interceptors.response.use(
  (response) => {
    const duration = Date.now() - (response.config as any).metadata?.startTime;
    
    logger.logApiResponse(
      response.config.method?.toUpperCase() || 'UNKNOWN',
      response.config.url || '',
      response.status,
      response.data,
      duration
    );

    return response;
  },
  (error) => {
    const duration = Date.now() - (error.config as any)?.metadata?.startTime;

    // Use error utilities for proper serialization
    const errorInfo = serializeError(error);
    const logMessage = getLogErrorMessage(error, `${error.config?.method?.toUpperCase() || 'UNKNOWN'} ${error.config?.url || ''} failed`);

    // Additional context for API errors
    const errorContext = {
      duration,
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      isNetworkError: !error.response,
      isTimeout: error.code === 'ECONNABORTED',
      baseURL: error.config?.baseURL,
      headers: error.config?.headers ? {
        'Content-Type': error.config.headers['Content-Type'],
        'Authorization': error.config.headers['Authorization'] ? '[PRESENT]' : '[NONE]'
      } : null
    };

    logger.error('API_ERROR', logMessage, {
      ...errorContext,
      errorDetails: errorInfo
    }, error);

    // Additional error categorization
    if (error.response?.status === 401) {
      logger.warn('API_AUTH', 'Authentication failed - token may be expired', errorDetails);
    } else if (error.response?.status === 403) {
      logger.warn('API_AUTH', 'Access forbidden - insufficient permissions', errorDetails);
    } else if (error.response?.status === 404) {
      logger.warn('API_NOT_FOUND', 'API endpoint not found', errorDetails);
    } else if (error.response?.status >= 500) {
      logger.error('API_SERVER_ERROR', 'Server error occurred', errorDetails);
    } else if (!error.response) {
      logger.error('API_NETWORK_ERROR', 'Network error or server unreachable', errorDetails);
    }
    
    return Promise.reject(error);
  }
);

// API service methods with enhanced logging
export const apiService = {
  // Auth endpoints
  login: async (credentials: { phone: string; password: string }) => {
    return withLogging('AUTH', 'user login', async () => {
      logger.logUserAction('LOGIN_ATTEMPT', { phone: credentials.phone });
      
      const response = await api.post("/auth/login", {
        ...credentials,
        password: '[REDACTED]' // Don't log actual password
      });
      
      if (response.data.token) {
        logger.logAuthentication('LOGIN', { 
          phone: credentials.phone,
          tokenReceived: true 
        });
      }
      
      return response.data;
    });
  },

  register: async (userData: any) => {
    return withLogging('AUTH', 'user registration', async () => {
      logger.logUserAction('REGISTER_ATTEMPT', { 
        phone: userData.phone,
        role: userData.role 
      });
      
      const sanitizedData = {
        ...userData,
        password: '[REDACTED]'
      };
      
      const response = await api.post("/auth/register", sanitizedData);
      
      logger.logAuthentication('REGISTER', { 
        phone: userData.phone,
        success: !!response.data 
      });
      
      return response.data;
    });
  },

  // Product endpoints
  getProducts: async (params?: any) => {
    return withLogging('PRODUCTS', 'fetch products', async () => {
      logger.logUserAction('FETCH_PRODUCTS', { filters: params });
      
      const response = await api.get("/marketplace/products", { params });
      
      logger.info('PRODUCTS', 'Products fetched successfully', {
        count: response.data.products?.length || 0,
        hasFilters: !!params && Object.keys(params).length > 0,
        filters: params
      });
      
      return response.data;
    });
  },

  getProduct: async (id: string) => {
    return withLogging('PRODUCTS', 'fetch single product', async () => {
      logger.logUserAction('VIEW_PRODUCT', { productId: id });
      
      const response = await api.get(`/marketplace/products/${id}`);
      
      logger.info('PRODUCTS', 'Product details fetched', {
        productId: id,
        productName: response.data.name
      });
      
      return response.data;
    });
  },

  getCategories: async () => {
    return withLogging('METADATA', 'fetch categories', async () => {
      const response = await api.get("/marketplace/categories");
      
      logger.info('METADATA', 'Categories fetched', {
        count: response.data.categories?.length || 0
      });
      
      return response.data;
    });
  },

  getCounties: async () => {
    return withLogging('METADATA', 'fetch counties', async () => {
      const response = await api.get("/marketplace/counties");
      
      logger.info('METADATA', 'Counties fetched', {
        count: response.data.counties?.length || 0
      });
      
      return response.data;
    });
  },

  // Wallet endpoints
  getWalletBalance: async () => {
    return withLogging('WALLET', 'fetch wallet balance', async () => {
      logger.logUserAction('VIEW_WALLET');
      
      const response = await api.get("/wallet/balance");
      
      logger.info('WALLET', 'Wallet balance fetched', {
        hasBalance: response.data.balance !== undefined
      });
      
      return response.data;
    });
  },

  // Farmer endpoints
  getConsignments: async () => {
    return withLogging('CONSIGNMENTS', 'fetch consignments', async () => {
      logger.logUserAction('VIEW_CONSIGNMENTS');
      
      const response = await api.get("/consignments");
      
      logger.info('CONSIGNMENTS', 'Consignments fetched', {
        count: Array.isArray(response.data) ? response.data.length : 0
      });
      
      return response.data;
    });
  },

  createConsignment: async (consignmentData: any) => {
    return withLogging('CONSIGNMENTS', 'create consignment', async () => {
      logger.logUserAction('CREATE_CONSIGNMENT', {
        produceName: consignmentData.produceName,
        category: consignmentData.category,
        quantity: consignmentData.quantity
      });
      
      const response = await api.post("/consignments", consignmentData);
      
      logger.info('CONSIGNMENTS', 'Consignment created successfully', {
        consignmentId: response.data.id,
        produceName: consignmentData.produceName
      });
      
      return response.data;
    });
  },

  // Order endpoints
  getOrders: async () => {
    return withLogging('ORDERS', 'fetch orders', async () => {
      logger.logUserAction('VIEW_ORDERS');
      
      const response = await api.get("/orders");
      
      logger.info('ORDERS', 'Orders fetched', {
        count: Array.isArray(response.data) ? response.data.length : 0
      });
      
      return response.data;
    });
  },

  createOrder: async (orderData: any) => {
    return withLogging('ORDERS', 'create order', async () => {
      logger.logUserAction('CREATE_ORDER', {
        totalAmount: orderData.totalAmount,
        itemCount: orderData.items?.length || 0
      });
      
      const response = await api.post("/orders", orderData);
      
      logger.info('ORDERS', 'Order created successfully', {
        orderId: response.data.id,
        totalAmount: orderData.totalAmount
      });
      
      return response.data;
    });
  },

  // Driver endpoints
  getAvailableDeliveries: async () => {
    return withLogging('DRIVER', 'fetch available deliveries', async () => {
      logger.logUserAction('VIEW_AVAILABLE_DELIVERIES');
      
      const response = await api.get("/driver/available-deliveries");
      
      logger.info('DRIVER', 'Available deliveries fetched', {
        count: Array.isArray(response.data) ? response.data.length : 0
      });
      
      return response.data;
    });
  },

  acceptDelivery: async (deliveryId: string) => {
    return withLogging('DRIVER', 'accept delivery', async () => {
      logger.logUserAction('ACCEPT_DELIVERY', { deliveryId });
      
      const response = await api.post("/driver/accept-delivery", { deliveryId });
      
      logger.info('DRIVER', 'Delivery accepted', { deliveryId });
      
      return response.data;
    });
  },

  getDriverEarnings: async () => {
    return withLogging('DRIVER', 'fetch earnings', async () => {
      logger.logUserAction('VIEW_EARNINGS');
      
      const response = await api.get("/driver/earnings");
      
      logger.info('DRIVER', 'Driver earnings fetched', {
        hasEarnings: response.data.totalEarnings !== undefined
      });
      
      return response.data;
    });
  },

  // Generic methods with logging
  get: async (url: string, config?: any) => {
    return withLogging('API', `GET ${url}`, async () => {
      return api.get(url, config);
    });
  },

  post: async (url: string, data?: any, config?: any) => {
    return withLogging('API', `POST ${url}`, async () => {
      return api.post(url, data, config);
    });
  },

  put: async (url: string, data?: any, config?: any) => {
    return withLogging('API', `PUT ${url}`, async () => {
      return api.put(url, data, config);
    });
  },

  delete: async (url: string, config?: any) => {
    return withLogging('API', `DELETE ${url}`, async () => {
      return api.delete(url, config);
    });
  }
};

// Initialize API service logging
logger.info('API_SERVICE', 'API service initialized and ready', {
  baseURL: API_BASE_URL,
  interceptorsSetup: true,
  timeoutMs: 30000
});

export default api;
