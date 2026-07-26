/**
 * API Client with Retry Logic and Error Recovery
 * Handles exponential backoff, request/response caching, and graceful error handling
 */

export interface RetryConfig {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
  retryableStatusCodes: number[];
}

export interface RequestOptions extends RequestInit {
  retryConfig?: Partial<RetryConfig>;
  timeout?: number;
  cache?: 'force-cache' | 'no-cache' | 'reload' | 'default';
}

interface CacheEntry {
  data: any;
  timestamp: number;
  ttl: number;
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  initialDelayMs: 500,
  maxDelayMs: 10000,
  backoffMultiplier: 2,
  retryableStatusCodes: [408, 429, 500, 502, 503, 504],
};

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes default
const responseCache = new Map<string, CacheEntry>();

/**
 * Generate cache key from URL and method
 */
function getCacheKey(url: string, method: string = 'GET'): string {
  return `${method}:${url}`;
}

/**
 * Check if cached response is still valid
 */
function isCacheValid(entry: CacheEntry): boolean {
  return Date.now() - entry.timestamp < entry.ttl;
}

/**
 * Get cached response if available
 */
function getCachedResponse(url: string, method: string = 'GET'): any | null {
  const key = getCacheKey(url, method);
  const cached = responseCache.get(key);

  if (cached && isCacheValid(cached)) {
    console.debug(`Cache hit: ${key}`);
    return cached.data;
  }

  // Remove expired cache
  if (cached) {
    responseCache.delete(key);
  }

  return null;
}

/**
 * Cache response
 */
function cacheResponse(url: string, method: string, data: any, ttl: number = CACHE_TTL_MS): void {
  const key = getCacheKey(url, method);
  responseCache.set(key, {
    data,
    timestamp: Date.now(),
    ttl,
  });
}

/**
 * Clear all cache
 */
export function clearCache(): void {
  responseCache.clear();
}

/**
 * Clear specific cache entry
 */
export function clearCacheEntry(url: string, method: string = 'GET'): void {
  const key = getCacheKey(url, method);
  responseCache.delete(key);
}

/**
 * Calculate exponential backoff delay
 */
function calculateBackoffDelay(attempt: number, config: RetryConfig): number {
  const delay = config.initialDelayMs * Math.pow(config.backoffMultiplier, attempt - 1);
  return Math.min(delay, config.maxDelayMs);
}

/**
 * Sleep utility
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Check if status code is retryable
 */
function isRetryableStatus(status: number, retryableStatuses: number[]): boolean {
  return retryableStatuses.includes(status);
}

/**
 * Enhanced fetch with retry logic and error handling
 */
export async function apiClient(
  url: string,
  options: RequestOptions = {}
): Promise<any> {
  const {
    method = 'GET',
    retryConfig: customRetryConfig,
    timeout = 30000,
    cache,
    ...fetchOptions
  } = options;

  const retryConfig = { ...DEFAULT_RETRY_CONFIG, ...customRetryConfig };

  // Check cache for GET requests
  if (method === 'GET' && cache !== 'no-cache' && cache !== 'reload') {
    const cached = getCachedResponse(url, method);
    if (cached) {
      return cached;
    }
  }

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= retryConfig.maxRetries; attempt++) {
    try {
      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(url, {
        method,
        ...fetchOptions,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Handle non-200 responses
      if (!response.ok) {
        const shouldRetry = isRetryableStatus(response.status, retryConfig.retryableStatusCodes);

        if (shouldRetry && attempt < retryConfig.maxRetries) {
          const delay = calculateBackoffDelay(attempt, retryConfig);
          console.warn(
            `API error (${response.status}) on attempt ${attempt}/${retryConfig.maxRetries}. Retrying in ${delay}ms...`,
            { url, status: response.status }
          );
          await sleep(delay);
          continue;
        }

        // Non-retryable error or max retries reached
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      // Success - parse and cache response
      const data = await response.json();

      // Cache successful GET responses
      if (method === 'GET' && cache !== 'no-cache') {
        cacheResponse(url, method, data);
      }

      return data;
    } catch (error) {
      lastError = error as Error;

      // Timeout errors should retry
      if (lastError.name === 'AbortError') {
        if (attempt < retryConfig.maxRetries) {
          const delay = calculateBackoffDelay(attempt, retryConfig);
          console.warn(`Request timeout on attempt ${attempt}/${retryConfig.maxRetries}. Retrying in ${delay}ms...`, {
            url,
          });
          await sleep(delay);
          continue;
        }
      }

      // Network errors should retry
      if (lastError.message.includes('Failed to fetch') || lastError.message.includes('NetworkError')) {
        if (attempt < retryConfig.maxRetries) {
          const delay = calculateBackoffDelay(attempt, retryConfig);
          console.warn(
            `Network error on attempt ${attempt}/${retryConfig.maxRetries}. Retrying in ${delay}ms...`,
            { url, error: lastError.message }
          );
          await sleep(delay);
          continue;
        }
      }

      // Other errors - don't retry
      throw lastError;
    }
  }

  // Max retries exceeded
  console.error(`Max retries (${retryConfig.maxRetries}) exceeded for ${url}`, lastError);
  throw lastError || new Error(`Failed to fetch ${url} after ${retryConfig.maxRetries} attempts`);
}

/**
 * Convenience methods
 */
export const api = {
  get: (url: string, options?: RequestOptions) =>
    apiClient(url, { ...options, method: 'GET' }),

  post: (url: string, body: any, options?: RequestOptions) =>
    apiClient(url, {
      ...options,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      body: JSON.stringify(body),
    }),

  put: (url: string, body: any, options?: RequestOptions) =>
    apiClient(url, {
      ...options,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      body: JSON.stringify(body),
    }),

  delete: (url: string, options?: RequestOptions) =>
    apiClient(url, { ...options, method: 'DELETE' }),

  patch: (url: string, body: any, options?: RequestOptions) =>
    apiClient(url, {
      ...options,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      body: JSON.stringify(body),
    }),
};

export default apiClient;
