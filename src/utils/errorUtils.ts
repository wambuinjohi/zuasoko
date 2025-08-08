/**
 * Utility functions for consistent error handling and serialization
 */

export interface SerializedError {
  name: string;
  message: string;
  status?: number;
  statusText?: string;
  code?: string;
  url?: string;
  method?: string;
  stack?: string;
  data?: any;
}

/**
 * Safely extracts error information from any error object
 */
export function serializeError(error: any): SerializedError {
  if (!error) {
    return {
      name: 'Unknown',
      message: 'No error details available'
    };
  }

  // Handle Error objects
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack
    };
  }

  // Handle Axios/API errors
  if (error.response) {
    return {
      name: error.name || 'API Error',
      message: error.message || 'API request failed',
      status: error.response.status,
      statusText: error.response.statusText,
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      data: error.response.data,
      stack: error.stack
    };
  }

  // Handle network/request errors
  if (error.request) {
    return {
      name: error.name || 'Network Error',
      message: error.message || 'Network request failed',
      code: error.code,
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      stack: error.stack
    };
  }

  // Handle string errors
  if (typeof error === 'string') {
    return {
      name: 'String Error',
      message: error
    };
  }

  // Handle object errors (try to extract meaningful info)
  if (typeof error === 'object') {
    try {
      const serialized: SerializedError = {
        name: error.name || error.type || 'Object Error',
        message: error.message || error.error || error.msg || 'Unknown object error'
      };

      // Add additional fields if available
      if (error.status) serialized.status = error.status;
      if (error.statusText) serialized.statusText = error.statusText;
      if (error.code) serialized.code = error.code;
      if (error.stack) serialized.stack = error.stack;

      return serialized;
    } catch {
      return {
        name: 'Serialization Error',
        message: 'Unable to serialize error object'
      };
    }
  }

  // Fallback for any other type
  return {
    name: 'Unknown Error',
    message: String(error)
  };
}

/**
 * Gets a user-friendly error message from any error
 */
export function getUserErrorMessage(error: any): string {
  const serialized = serializeError(error);
  
  // Return the most appropriate message for the user
  if (serialized.status === 404) {
    return 'The requested resource was not found';
  }
  
  if (serialized.status === 401) {
    return 'Authentication required. Please login again.';
  }
  
  if (serialized.status === 403) {
    return 'You do not have permission to access this resource';
  }
  
  if (serialized.status >= 500) {
    return 'Server error occurred. Please try again later.';
  }
  
  if (serialized.name === 'AbortError') {
    return 'Request timed out. Please try again.';
  }
  
  if (serialized.name === 'Network Error' || serialized.code === 'ERR_NETWORK') {
    return 'Network connection issue. Please check your internet connection.';
  }
  
  // Return the error message or a fallback
  return serialized.message || 'An unexpected error occurred';
}

/**
 * Creates a detailed error log message
 */
export function getLogErrorMessage(error: any, context?: string): string {
  const serialized = serializeError(error);
  const prefix = context ? `${context}: ` : '';
  
  if (serialized.status) {
    return `${prefix}${serialized.message} (${serialized.status} ${serialized.statusText || ''})`.trim();
  }
  
  return `${prefix}${serialized.message}`;
}

/**
 * Safely stringifies any value for logging purposes
 */
export function safeStringify(value: any): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    try {
      return String(value);
    } catch {
      return '[Unable to stringify value]';
    }
  }
}

/**
 * Enhanced console error logging that never shows [object Object]
 */
export function logError(category: string, message: string, error?: any, data?: any): void {
  const timestamp = new Date().toISOString();
  const errorInfo = error ? serializeError(error) : null;
  const logMessage = errorInfo ? getLogErrorMessage(error, message) : message;
  
  console.error(`[${timestamp}] [ERROR] [${category}] ${logMessage}`);
  
  if (errorInfo) {
    console.error('Error Details:', errorInfo);
  }
  
  if (data) {
    console.error('Additional Data:', data);
  }
  
  if (errorInfo?.stack) {
    console.error('Stack Trace:', errorInfo.stack);
  }
}

/**
 * Creates a standardized error response for API errors
 */
export function createErrorResponse(error: any): { error: string; details?: SerializedError } {
  const serialized = serializeError(error);
  const userMessage = getUserErrorMessage(error);
  
  return {
    error: userMessage,
    details: serialized
  };
}
