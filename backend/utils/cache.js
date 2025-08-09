const redis = require('redis');
const logger = require('./logger');

// Default cache TTL in seconds (5 minutes)
const DEFAULT_TTL = 300;

class Cache {
  constructor() {
    if (process.env.REDIS_URL) {
      this.client = redis.createClient({
        url: process.env.REDIS_URL,
        socket: {
          tls: process.env.NODE_ENV === 'production',
          rejectUnauthorized: false
        }
      });
    } else {
      this.client = redis.createClient({
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD
      });
    }

    // Connect to Redis
    this.client.connect().catch(err => {
      logger.error('Redis connection error:', err);
    });

    // Handle connection events
    this.client.on('connect', () => {
      logger.info('Redis client connected');
    });

    this.client.on('error', (err) => {
      logger.error(`Redis error: ${err}`);
    });
  }

  /**
   * Get a value from cache
   * @param {string} key - Cache key
   * @returns {Promise<object|null>} - Cached value or null if not found
   */
  async get(key) {
    try {
      const cached = await this.client.get(key);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      logger.error(`Cache get error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set a value in cache
   * @param {string} key - Cache key
   * @param {any} value - Value to cache
   * @param {number} ttl - Time to live in seconds (default: 5 minutes)
   * @returns {Promise<boolean>} - Success status
   */
  async set(key, value, ttl = DEFAULT_TTL) {
    try {
      const stringValue = JSON.stringify(value);
      if (ttl > 0) {
        await this.client.set(key, stringValue, { EX: ttl });
      } else {
        await this.client.set(key, stringValue);
      }
      return true;
    } catch (error) {
      logger.error(`Cache set error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Delete a key from cache
   * @param {string} key - Cache key to delete
   * @returns {Promise<boolean>} - Success status
   */
  async del(key) {
    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      logger.error(`Cache delete error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Clear all cache
   * @returns {Promise<boolean>} - Success status
   */
  async clear() {
    try {
      await this.client.flushAll();
      return true;
    } catch (error) {
      logger.error('Cache clear error:', error);
      return false;
    }
  }

  /**
   * Generate a cache key from request parameters
   * @param {object} req - Express request object
   * @returns {string} - Generated cache key
   */
  generateKey(req) {
    const { baseUrl, path, query, user } = req;
    const userId = user ? user.id : 'anonymous';
    const queryString = Object.keys(query)
      .sort()
      .map(key => `${key}=${query[key]}`)
      .join('&');
    
    return `cache:${userId}:${baseUrl}${path}${queryString ? `?${queryString}` : ''}`;
  }
}

// Create and export a singleton instance
const cache = new Cache();

// Export middleware for route caching
const cacheMiddleware = (ttl = DEFAULT_TTL) => {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    try {
      const key = cache.generateKey(req);
      const cachedData = await cache.get(key);

      if (cachedData) {
        logger.debug(`Cache hit for key: ${key}`);
        return res.json(cachedData);
      }

      // Override res.json to cache the response
      const originalJson = res.json;
      res.json = (body) => {
        // Only cache successful responses (status 200-299)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          cache.set(key, body, ttl).catch(err => {
            logger.error('Error setting cache:', err);
          });
        }
        originalJson.call(res, body);
      };

      next();
    } catch (error) {
      logger.error('Cache middleware error:', error);
      next();
    }
  };
};

// Invalidation helper
const invalidateByPattern = async (pattern) => {
  if (!cache.client) return;
  
  try {
    const keys = await cache.client.keys(pattern);

    if (keys && keys.length > 0) {
      await Promise.all(keys.map(key => cache.del(key)));
      logger.debug(`Invalidated ${keys.length} cache entries for pattern: ${pattern}`);
    }
  } catch (error) {
    logger.error('Cache invalidation error:', error);
  }
};

module.exports = {
  cache,
  cacheMiddleware,
  invalidateByPattern
};
