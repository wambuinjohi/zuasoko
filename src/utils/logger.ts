export interface LogEntry {
  timestamp: string;
  level: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL';
  category: string;
  message: string;
  data?: any;
  stack?: string;
  userAgent?: string;
  url?: string;
  userId?: string;
  sessionId?: string;
}

export class Logger {
  private static instance: Logger;
  private logBuffer: LogEntry[] = [];
  private sessionId: string;
  private maxBufferSize = 100;
  private flushInterval = 30000; // 30 seconds

  private constructor() {
    this.sessionId = this.generateSessionId();
    this.startPeriodicFlush();
    this.setupErrorHandlers();
  }

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private setupErrorHandlers(): void {
    // Capture unhandled errors
    window.addEventListener('error', (event) => {
      this.error('UNHANDLED_ERROR', 'Unhandled JavaScript error', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        stack: event.error?.stack
      });
    });

    // Capture unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.error('UNHANDLED_REJECTION', 'Unhandled Promise rejection', {
        reason: this.serializeError(event.reason),
        stack: event.reason?.stack
      });
    });
  }

  private serializeError(error: any): any {
    if (!error) return null;
    
    // Handle different types of errors
    if (error instanceof Error) {
      return {
        name: error.name,
        message: error.message,
        stack: error.stack,
        cause: error.cause
      };
    }
    
    // Handle axios errors
    if (error.response) {
      return {
        message: error.message || 'API Error',
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
        url: error.config?.url,
        method: error.config?.method
      };
    }
    
    // Handle network errors
    if (error.request) {
      return {
        message: error.message || 'Network Error',
        code: error.code,
        url: error.config?.url,
        method: error.config?.method
      };
    }
    
    // Handle string errors
    if (typeof error === 'string') {
      return { message: error };
    }
    
    // Handle object errors
    if (typeof error === 'object') {
      try {
        return JSON.parse(JSON.stringify(error));
      } catch {
        return { message: error.toString(), type: typeof error };
      }
    }
    
    return { message: String(error), type: typeof error };
  }

  private createLogEntry(
    level: LogEntry['level'],
    category: string,
    message: string,
    data?: any,
    error?: any
  ): LogEntry {
    const userId = localStorage.getItem('userId') || 'anonymous';
    
    return {
      timestamp: new Date().toISOString(),
      level,
      category,
      message,
      data: data ? this.sanitizeData(data) : undefined,
      stack: error?.stack,
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId,
      sessionId: this.sessionId
    };
  }

  private sanitizeData(data: any): any {
    try {
      // Remove sensitive information
      const sanitized = JSON.parse(JSON.stringify(data));
      this.removeSensitiveFields(sanitized);
      return sanitized;
    } catch {
      return '[Unable to serialize data]';
    }
  }

  private removeSensitiveFields(obj: any): void {
    if (!obj || typeof obj !== 'object') return;

    const sensitiveFields = ['password', 'token', 'authorization', 'secret', 'key'];
    
    for (const key in obj) {
      if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
        obj[key] = '[REDACTED]';
      } else if (typeof obj[key] === 'object') {
        this.removeSensitiveFields(obj[key]);
      }
    }
  }

  private addToBuffer(entry: LogEntry): void {
    this.logBuffer.push(entry);

    // Console output for development - with proper serialization
    const consoleMethod = entry.level === 'ERROR' || entry.level === 'FATAL' ? 'error' :
                         entry.level === 'WARN' ? 'warn' :
                         entry.level === 'DEBUG' ? 'debug' : 'log';

    // Properly format console output
    const consoleData = {
      ...entry.data,
      stack: entry.stack
    };

    console[consoleMethod](`[${entry.timestamp}] [${entry.level}] [${entry.category}] ${entry.message}`, consoleData);

    // Flush if buffer is full
    if (this.logBuffer.length >= this.maxBufferSize) {
      this.flush();
    }
  }

  private async flush(): Promise<void> {
    if (this.logBuffer.length === 0) return;

    try {
      const logs = [...this.logBuffer];
      this.logBuffer = [];

      // Send to server endpoint
      await fetch('/api/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ logs })
      });

    } catch (error) {
      console.error('Failed to flush logs:', error);
      // Don't add this error back to buffer to avoid infinite loop
    }
  }

  private startPeriodicFlush(): void {
    setInterval(() => {
      this.flush();
    }, this.flushInterval);

    // Flush on page unload
    window.addEventListener('beforeunload', () => {
      this.flush();
    });
  }

  // Public logging methods with improved error handling
  public debug(category: string, message: string, data?: any): void {
    this.addToBuffer(this.createLogEntry('DEBUG', category, message, data));
  }

  public info(category: string, message: string, data?: any): void {
    this.addToBuffer(this.createLogEntry('INFO', category, message, data));
  }

  public warn(category: string, message: string, data?: any): void {
    this.addToBuffer(this.createLogEntry('WARN', category, message, data));
  }

  public error(category: string, message: string, data?: any, error?: any): void {
    // Serialize the error properly
    const serializedError = error ? this.serializeError(error) : null;
    const enhancedData = {
      ...data,
      errorDetails: serializedError
    };
    
    this.addToBuffer(this.createLogEntry('ERROR', category, message, enhancedData, error));
  }

  public fatal(category: string, message: string, data?: any, error?: any): void {
    // Serialize the error properly
    const serializedError = error ? this.serializeError(error) : null;
    const enhancedData = {
      ...data,
      errorDetails: serializedError
    };
    
    this.addToBuffer(this.createLogEntry('FATAL', category, message, enhancedData, error));
  }

  // Specialized logging methods
  public logApiRequest(method: string, url: string, data?: any): void {
    this.info('API_REQUEST', `${method.toUpperCase()} ${url}`, {
      method,
      url,
      requestData: data
    });
  }

  public logApiResponse(method: string, url: string, status: number, data?: any, duration?: number): void {
    const level = status >= 400 ? 'ERROR' : 'INFO';
    this.addToBuffer(this.createLogEntry(level, 'API_RESPONSE', `${method.toUpperCase()} ${url} - ${status}`, {
      method,
      url,
      status,
      responseData: data,
      duration
    }));
  }

  public logApiError(method: string, url: string, error: any): void {
    const serializedError = this.serializeError(error);
    this.error('API_ERROR', `${method.toUpperCase()} ${url} failed`, {
      method,
      url,
      ...serializedError
    }, error);
  }

  public logUserAction(action: string, details?: any): void {
    this.info('USER_ACTION', action, details);
  }

  public logPageView(page: string): void {
    this.info('PAGE_VIEW', `User viewed ${page}`, {
      page,
      referrer: document.referrer
    });
  }

  public logAuthentication(event: 'LOGIN' | 'LOGOUT' | 'AUTH_FAILED', details?: any): void {
    this.info('AUTH', event, details);
  }

  public logPerformance(metric: string, value: number, details?: any): void {
    this.info('PERFORMANCE', `${metric}: ${value}ms`, {
      metric,
      value,
      ...details
    });
  }
}

// Export singleton instance
export const logger = Logger.getInstance();

// Helper function for try-catch logging
export function withLogging<T>(
  category: string,
  operation: string,
  fn: () => T | Promise<T>
): Promise<T> {
  return Promise.resolve().then(async () => {
    const startTime = Date.now();
    logger.debug(category, `Starting ${operation}`);
    
    try {
      const result = await fn();
      const duration = Date.now() - startTime;
      logger.info(category, `Completed ${operation}`, { duration });
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      logger.error(category, `Failed ${operation}`, { duration }, error);
      throw error;
    }
  });
}
