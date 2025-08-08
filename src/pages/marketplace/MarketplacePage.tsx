import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiService } from "../../services/api";
import { logger } from "../../utils/logger";
import { serializeError, getUserErrorMessage, getLogErrorMessage } from "../../utils/errorUtils";
import {
  Search,
  Filter,
  MapPin,
  Star,
  ShoppingCart,
  Heart,
  Eye,
  AlertCircle,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useCart } from "../../store/cart";
import { useAuthStore } from "../../store/auth";
import toast from "react-hot-toast";

interface Product {
  id: string | number;
  name: string;
  category: string;
  price_per_unit?: number;
  pricePerUnit?: number;
  unit: string;
  stock_quantity?: number;
  stockQuantity?: number;
  images?: string[];
  description: string;
  is_featured?: boolean;
  isFeatured?: boolean;
  isAvailable?: boolean;
  tags?: string[];
  farmer?: {
    id: string;
    county: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
  farmer_name?: string;
  farmer_county?: string;
  created_at?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface Filters {
  category: string;
  county: string;
  search: string;
  minPrice: string;
  maxPrice: string;
  featured: boolean;
}

export default function MarketplacePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [counties, setCounties] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [filters, setFilters] = useState<Filters>({
    category: "",
    county: "",
    search: "",
    minPrice: "",
    maxPrice: "",
    featured: false,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  });

  const { addToCart, isLoading: cartLoading } = useCart();
  const { user, isAuthenticated } = useAuthStore();

  // Log page view
  useEffect(() => {
    logger.logPageView('/marketplace');
    logger.logUserAction('MARKETPLACE_VISIT', {
      isAuthenticated,
      userRole: user?.role
    });
  }, []);

  // Check API connectivity
  const checkApiConnection = async () => {
    try {
      logger.debug('MARKETPLACE', 'Checking API connectivity');
      setConnectionStatus('checking');
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${process.env.VITE_API_URL || '/api'}/status`, {
        method: 'GET',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        setConnectionStatus('online');
        setApiError(null);
        logger.info('MARKETPLACE', 'API connection successful');
        return true;
      } else {
        throw new Error(`API returned ${response.status}: ${response.statusText}`);
      }
    } catch (error: any) {
      const errorInfo = {
        name: error?.name || 'Unknown',
        message: error?.message || 'Connection failed',
        aborted: error?.name === 'AbortError',
        status: error?.status,
        stack: error?.stack
      };

      logger.error('MARKETPLACE', `API connection failed: ${errorInfo.message}`, {
        errorDetails: errorInfo
      }, error);
      
      setConnectionStatus('offline');
      setApiError('Unable to connect to server. Please check your connection.');
      return false;
    }
  };

  // Fetch products with comprehensive error handling
  const fetchProducts = async (page = 1) => {
    const startTime = Date.now();
    setLoading(true);
    setApiError(null);

    logger.info('MARKETPLACE', 'Fetching products', {
      page,
      filters,
      timestamp: new Date().toISOString()
    });

    try {
      const params = {
        page: page.toString(),
        limit: pagination.limit.toString(),
        ...(filters.category && { category: filters.category }),
        ...(filters.county && { county: filters.county }),
        ...(filters.search && { search: filters.search }),
        ...(filters.minPrice && { minPrice: filters.minPrice }),
        ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
        ...(filters.featured && { featured: "true" }),
      };

      logger.debug('MARKETPLACE', 'Making API call to fetch products', { params });

      const data = await apiService.getProducts(params);
      const duration = Date.now() - startTime;

      logger.logPerformance('FETCH_PRODUCTS', duration, {
        page,
        filtersApplied: Object.keys(filters).filter(key => filters[key as keyof Filters]).length,
        productsReceived: data.products?.length || 0,
        apiResponse: {
          hasProducts: !!data.products,
          productsLength: data.products?.length,
          hasPagination: !!data.pagination,
          message: data.message
        }
      });

      // Handle the API response
      const productsArray = data.products || data || [];
      
      logger.debug('MARKETPLACE', 'Processing API response', {
        dataType: typeof data,
        hasProductsProperty: 'products' in data,
        productsArrayType: typeof productsArray,
        isArray: Array.isArray(productsArray),
        productsLength: productsArray.length,
        firstProduct: productsArray[0] || null
      });
      
      if (Array.isArray(productsArray)) {
        setProducts(productsArray);
        setConnectionStatus('online');
        
        if (productsArray.length > 0) {
          logger.info('MARKETPLACE', 'Products loaded successfully', {
            count: productsArray.length,
            source: data.source || 'api',
            hasRealData: true
          });
          
          toast.success(`✅ Loaded ${productsArray.length} products from server`);
        } else {
          logger.warn('MARKETPLACE', 'No products returned from API', {
            apiMessage: data.message,
            responseData: data
          });
          toast.info('No products available at the moment');
        }

        if (data.pagination) {
          setPagination((prev) => ({
            ...prev,
            ...data.pagination,
            page,
          }));
        } else {
          setPagination((prev) => ({
            ...prev,
            page,
            total: productsArray.length,
            totalPages: Math.max(1, Math.ceil(productsArray.length / prev.limit)),
          }));
        }
      } else {
        const errorMsg = "Invalid products data format received from API";
        logger.error('MARKETPLACE', errorMsg, {
          receivedDataType: typeof productsArray,
          receivedData: productsArray,
          fullApiResponse: data
        });
        throw new Error(errorMsg);
      }

    } catch (error: any) {
      const duration = Date.now() - startTime;

      // Ensure proper error serialization for logging
      const errorInfo = {
        name: error?.name || 'Unknown',
        message: error?.message || 'Unknown error',
        status: error?.response?.status,
        statusText: error?.response?.statusText,
        url: error?.config?.url,
        method: error?.config?.method,
        code: error?.code,
        stack: error?.stack
      };

      logger.error('MARKETPLACE', `Failed to fetch products: ${errorInfo.message}`, {
        duration,
        page,
        filters,
        apiUrl: `${process.env.VITE_API_URL || '/api'}/marketplace/products`,
        errorDetails: errorInfo
      }, error);

      setConnectionStatus('offline');

      // Get a user-friendly error message
      const userErrorMessage = errorInfo.message ||
                              error?.response?.data?.message ||
                              error?.response?.data?.error ||
                              'Failed to load products';

      setApiError(userErrorMessage);
      setProducts([]); // Clear products on error
      
      // Show user-friendly error message
      if (error.name === 'AbortError') {
        toast.error('⏱️ Request timeout - please try again');
      } else if (error.message && error.message.includes('Network Error')) {
        toast.error('🌐 Connection issue - please check your internet');
      } else if (error.response?.status === 500) {
        toast.error('🔧 Server error - our team has been notified');
      } else if (error.response?.status === 404) {
        toast.error('🔍 API endpoint not found');
      } else {
        toast.error('❌ Unable to load products - please try again');
      }

    } finally {
      setLoading(false);
    }
  };

  // Fetch metadata with error handling
  const fetchMetadata = async () => {
    logger.debug('MARKETPLACE', 'Fetching metadata (categories and counties)');

    // Set fallback data immediately
    const fallbackCategories = ['Vegetables', 'Root Vegetables', 'Leafy Greens', 'Fruits', 'Grains', 'Legumes'];
    const fallbackCounties = ['Nairobi', 'Nakuru', 'Meru', 'Nyeri', 'Kiambu', 'Kisumu', 'Mombasa', 'Eldoret'];

    setCategories(fallbackCategories);
    setCounties(fallbackCounties);

    try {
      const [categoriesResponse, countiesResponse] = await Promise.allSettled([
        apiService.getCategories(),
        apiService.getCounties(),
      ]);

      if (categoriesResponse.status === 'fulfilled') {
        const cats = categoriesResponse.value.categories || categoriesResponse.value || fallbackCategories;
        setCategories(cats);
        logger.info('MARKETPLACE', 'Categories loaded from API', { count: cats.length });
      } else {
        logger.warn('MARKETPLACE', 'Failed to load categories from API', {
          error: categoriesResponse.reason?.message
        }, categoriesResponse.reason);
      }

      if (countiesResponse.status === 'fulfilled') {
        const cos = countiesResponse.value.counties || countiesResponse.value || fallbackCounties;
        setCounties(cos);
        logger.info('MARKETPLACE', 'Counties loaded from API', { count: cos.length });
      } else {
        logger.warn('MARKETPLACE', 'Failed to load counties from API', {
          error: countiesResponse.reason?.message
        }, countiesResponse.reason);
      }

    } catch (error) {
      logger.error('MARKETPLACE', 'Metadata fetch failed completely', {}, error);
    }
  };

  // Initialize page
  useEffect(() => {
    const initializePage = async () => {
      logger.info('MARKETPLACE', 'Initializing marketplace page');
      
      await checkApiConnection();
      await fetchMetadata();
    };

    initializePage();
  }, []);

  // Fetch products when filters change
  useEffect(() => {
    fetchProducts(1);
  }, [filters]);

  const handleFilterChange = (key: keyof Filters, value: string | boolean) => {
    logger.logUserAction('FILTER_CHANGE', { filterKey: key, filterValue: value });
    
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleAddToCart = (product: Product) => {
    try {
      logger.logUserAction('ADD_TO_CART', {
        productId: product.id,
        productName: product.name,
        price: product.pricePerUnit || product.price_per_unit,
        isAuthenticated
      });

      addToCart(product, 1);
      toast.success(`Added ${product.name} to cart`);
      
      logger.info('CART', 'Product added to cart successfully', {
        productId: product.id,
        productName: product.name
      });
    } catch (error: any) {
      const errorInfo = {
        name: error?.name || 'Unknown',
        message: error?.message || 'Add to cart failed'
      };

      logger.error('CART', `Failed to add product to cart: ${errorInfo.message}`, {
        productId: product.id,
        errorDetails: errorInfo
      }, error);
      toast.error("Failed to add item to cart");
    }
  };

  const clearFilters = () => {
    logger.logUserAction('CLEAR_FILTERS');
    
    setFilters({
      category: "",
      county: "",
      search: "",
      minPrice: "",
      maxPrice: "",
      featured: false,
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getConnectionIcon = () => {
    switch (connectionStatus) {
      case 'online':
        return <Wifi className="w-4 h-4 text-green-500" />;
      case 'offline':
        return <WifiOff className="w-4 h-4 text-red-500" />;
      default:
        return <div className="w-4 h-4 animate-pulse bg-yellow-500 rounded-full" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header with Connection Status */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Fresh Marketplace
            </h1>
            <p className="text-gray-600">
              Discover fresh produce directly from local farmers
            </p>
          </div>
          
          <div className="flex items-center space-x-2 text-sm">
            {getConnectionIcon()}
            <span className={`font-medium ${
              connectionStatus === 'online' ? 'text-green-600' : 
              connectionStatus === 'offline' ? 'text-red-600' : 'text-yellow-600'
            }`}>
              {connectionStatus === 'online' ? 'Connected' : 
               connectionStatus === 'offline' ? 'Offline' : 'Connecting...'}
            </span>
          </div>
        </div>

        {/* API Error Banner */}
        {apiError && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
              <div className="text-red-700">
                <strong>Connection Error:</strong> {apiError}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Search and Filter Controls */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:space-x-4 space-y-4 lg:space-y-0">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
              />
            </div>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleFilterChange("featured", !filters.featured)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filters.featured
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <Star
                className={`w-4 h-4 inline mr-1 ${filters.featured ? "fill-current" : ""}`}
              />
              Featured
            </button>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium transition-colors"
            >
              <Filter className="w-4 h-4 inline mr-1" />
              Filters
            </button>
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={filters.category}
                  onChange={(e) =>
                    handleFilterChange("category", e.target.value)
                  }
                >
                  <option value="">All Categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* County Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  County
                </label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={filters.county}
                  onChange={(e) => handleFilterChange("county", e.target.value)}
                >
                  <option value="">All Counties</option>
                  {counties.map((county) => (
                    <option key={county} value={county}>
                      {county}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Min Price (KES)
                </label>
                <input
                  type="number"
                  placeholder="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={filters.minPrice}
                  onChange={(e) =>
                    handleFilterChange("minPrice", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Price (KES)
                </label>
                <input
                  type="number"
                  placeholder="1000"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={filters.maxPrice}
                  onChange={(e) =>
                    handleFilterChange("maxPrice", e.target.value)
                  }
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={clearFilters}
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results Summary */}
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-600">
          {loading
            ? "Loading..."
            : `Showing ${products.length} of ${pagination.total} products`}
        </p>

        {pagination.totalPages > 1 && (
          <div className="text-sm text-gray-600">
            Page {pagination.page} of {pagination.totalPages}
          </div>
        )}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow-sm border overflow-hidden animate-pulse"
            >
              <div className="h-48 bg-gray-200"></div>
              <div className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded mb-2"></div>
                <div className="h-6 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-gray-400 text-6xl mb-4">🛒</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No products found
          </h3>
          <p className="text-gray-600 mb-6">
            {apiError 
              ? "Unable to connect to the server. Please check your connection and try again."
              : "Try adjusting your search or filter criteria"
            }
          </p>
          <div className="space-x-4">
            <button
              onClick={clearFilters}
              className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
            >
              Clear Filters
            </button>
            {apiError && (
              <button
                onClick={() => fetchProducts(1)}
                className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Retry Connection
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.isArray(products) &&
            products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Product Image */}
                <div className="relative h-48 bg-gray-200">
                  {product.images && product.images.length > 0 ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src =
                          "/api/placeholder/300/200?text=" +
                          encodeURIComponent(product.name);
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <div className="text-center">
                        <Eye className="w-8 h-8 mx-auto mb-2" />
                        <span className="text-sm">{product.name}</span>
                      </div>
                    </div>
                  )}

                  {/* Featured Badge */}
                  {(product.isFeatured || product.is_featured) && (
                    <div className="absolute top-2 left-2 bg-yellow-400 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
                      ⭐ Featured
                    </div>
                  )}

                  {/* Stock Badge */}
                  {(product.stockQuantity || product.stock_quantity) < 10 &&
                    (product.stockQuantity || product.stock_quantity) > 0 && (
                      <div className="absolute top-2 right-2 bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">
                        Low Stock
                      </div>
                    )}

                  {(product.stockQuantity || product.stock_quantity) === 0 && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <span className="text-white font-medium">
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 text-sm line-clamp-2">
                      {product.name}
                    </h3>
                    <button className="text-gray-400 hover:text-red-500 transition-colors ml-2">
                      <Heart className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-gray-600 text-xs mb-2 line-clamp-2">
                    {product.description}
                  </p>

                  <div className="flex items-center text-xs text-gray-500 mb-3">
                    <MapPin className="w-3 h-3 mr-1" />
                    <span>
                      {product.farmer?.county ||
                        product.farmer_county ||
                        "Unknown"}
                    </span>
                    <span className="mx-2">•</span>
                    <span>
                      {product.farmer?.user?.firstName ||
                        product.farmer_name ||
                        "Farmer"}{" "}
                      {product.farmer?.user?.lastName || ""}
                    </span>
                  </div>

                  {/* Tags */}
                  {product.tags && product.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {product.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-lg font-bold text-gray-900">
                        {formatPrice(
                          product.pricePerUnit || product.price_per_unit,
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        per {product.unit}
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Link
                        to={`/marketplace/product/${product.id}`}
                        className="bg-gray-100 text-gray-700 px-2 py-2 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium flex items-center"
                        onClick={() => logger.logUserAction('VIEW_PRODUCT_DETAILS', { productId: product.id })}
                      >
                        <Eye className="w-4 h-4" />
                      </Link>

                      {(product.stockQuantity || product.stock_quantity) > 0 ? (
                        <button
                          onClick={() => handleAddToCart(product)}
                          disabled={cartLoading}
                          className="bg-primary-600 text-white px-3 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors text-sm font-medium flex items-center space-x-1"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          <span>Add to Cart</span>
                        </button>
                      ) : (
                        <button
                          disabled
                          className="bg-gray-300 text-gray-500 px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1 cursor-not-allowed"
                        >
                          <span>Out of Stock</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && !loading && (
        <div className="mt-8 flex justify-center">
          <div className="flex space-x-1">
            <button
              onClick={() => fetchProducts(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
              const pageNum = Math.max(1, pagination.page - 2) + i;
              if (pageNum > pagination.totalPages) return null;

              return (
                <button
                  key={pageNum}
                  onClick={() => fetchProducts(pageNum)}
                  className={`px-3 py-2 text-sm font-medium border rounded-md ${
                    pageNum === pagination.page
                      ? "bg-primary-600 text-white border-primary-600"
                      : "text-gray-500 bg-white border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => fetchProducts(pagination.page + 1)}
              disabled={pagination.page === pagination.totalPages}
              className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
