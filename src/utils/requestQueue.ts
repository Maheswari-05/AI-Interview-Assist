/**
 * Request Queue for Offline Support
 * Queues requests when offline and retries when connection is restored
 */

export interface QueuedRequest {
  id: string;
  url: string;
  method: string;
  body?: any;
  headers?: Record<string, string>;
  timestamp: number;
  retryCount: number;
  maxRetries: number;
}

class RequestQueue {
  private queue: Map<string, QueuedRequest> = new Map();
  private isProcessing = false;
  private isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private processInterval: NodeJS.Timeout | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleOnline());
      window.addEventListener('offline', () => this.handleOffline());
    }
    this.startPeriodicProcessing();
  }

  /**
   * Add request to queue
   */
  enqueue(request: QueuedRequest): void {
    const id = request.id || `${Date.now()}-${Math.random()}`;
    this.queue.set(id, { ...request, id });
    console.log(`Request queued: ${request.method} ${request.url}`, { queueSize: this.queue.size });

    // Try to process immediately if online
    if (this.isOnline) {
      this.processQueue();
    }
  }

  /**
   * Remove request from queue
   */
  dequeue(id: string): void {
    this.queue.delete(id);
  }

  /**
   * Get queued request
   */
  getRequest(id: string): QueuedRequest | undefined {
    return this.queue.get(id);
  }

  /**
   * Get all queued requests
   */
  getQueue(): QueuedRequest[] {
    return Array.from(this.queue.values());
  }

  /**
   * Get queue size
   */
  getQueueSize(): number {
    return this.queue.size;
  }

  /**
   * Clear all queued requests
   */
  clearQueue(): void {
    this.queue.clear();
    console.log('Request queue cleared');
  }

  /**
   * Clear old requests (older than 24 hours)
   */
  clearOldRequests(ageMs: number = 24 * 60 * 60 * 1000): void {
    const now = Date.now();
    const toDelete: string[] = [];

    for (const [id, request] of this.queue) {
      if (now - request.timestamp > ageMs) {
        toDelete.push(id);
      }
    }

    toDelete.forEach((id) => this.queue.delete(id));
    if (toDelete.length > 0) {
      console.log(`Cleaned up ${toDelete.length} old queued requests`);
    }
  }

  /**
   * Process queue when online
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessing || !this.isOnline || this.queue.size === 0) {
      return;
    }

    this.isProcessing = true;

    try {
      const requests = Array.from(this.queue.values());

      for (const request of requests) {
        try {
          console.log(`Processing queued request: ${request.method} ${request.url}`);

          const response = await fetch(request.url, {
            method: request.method,
            headers: {
              'Content-Type': 'application/json',
              ...request.headers,
            },
            body: request.body ? JSON.stringify(request.body) : undefined,
          });

          if (response.ok) {
            this.dequeue(request.id);
            console.log(`Successfully processed: ${request.method} ${request.url}`);
          } else if (response.status >= 500 || response.status === 429) {
            // Server error - retry later
            if (request.retryCount < request.maxRetries) {
              request.retryCount++;
              console.warn(
                `Retrying queued request (${request.retryCount}/${request.maxRetries}): ${request.method} ${request.url}`
              );
            } else {
              this.dequeue(request.id);
              console.error(`Max retries exceeded for: ${request.method} ${request.url}`);
            }
          } else {
            // Client error - remove from queue
            this.dequeue(request.id);
            console.error(`Removing failed request: ${request.method} ${request.url} (${response.status})`);
          }
        } catch (error) {
          console.error(`Error processing queued request: ${request.method} ${request.url}`, error);
          // Keep in queue for retry
        }
      }
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Handle going online
   */
  private handleOnline(): void {
    console.log('Network connection restored');
    this.isOnline = true;
    this.processQueue();
  }

  /**
   * Handle going offline
   */
  private handleOffline(): void {
    console.log('Network connection lost');
    this.isOnline = false;
  }

  /**
   * Check if online
   */
  isConnected(): boolean {
    return this.isOnline;
  }

  /**
   * Start periodic processing
   */
  private startPeriodicProcessing(): void {
    // Process queue every 30 seconds
    this.processInterval = setInterval(() => {
      if (this.isOnline) {
        this.processQueue();
      }
    }, 30000);
  }

  /**
   * Stop periodic processing
   */
  stopPeriodicProcessing(): void {
    if (this.processInterval) {
      clearInterval(this.processInterval);
      this.processInterval = null;
    }
  }

  /**
   * Persist queue to localStorage
   */
  persistToStorage(key: string = 'vivai_request_queue'): void {
    try {
      const queueData = Array.from(this.queue.values());
      localStorage.setItem(key, JSON.stringify(queueData));
      console.log('Request queue persisted to storage');
    } catch (error) {
      console.error('Failed to persist request queue:', error);
    }
  }

  /**
   * Restore queue from localStorage
   */
  restoreFromStorage(key: string = 'vivai_request_queue'): void {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const queueData = JSON.parse(stored);
        queueData.forEach((request: QueuedRequest) => {
          this.queue.set(request.id, request);
        });
        console.log(`Restored ${queueData.length} requests from storage`);
      }
    } catch (error) {
      console.error('Failed to restore request queue from storage:', error);
    }
  }
}

// Export singleton instance
export const requestQueue = new RequestQueue();

export default RequestQueue;
