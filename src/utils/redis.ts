import Redis from 'ioredis';

export const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
});

redis.on('connect', () => {
  console.log('Connected to Redis');
});

redis.on('error', (err) => {
  // IMPORTANT: Do NOT shut down server on Redis failure in development
  if (process.env.NODE_ENV === 'development') {
    console.warn('Redis connection error in development mode (continuing):', err.message);
  } else {
    console.error('Redis connection error:', err);
  }
});

redis.on('close', () => {
  // IMPORTANT: Do NOT shut down server on Redis failure in development
  if (process.env.NODE_ENV === 'development') {
    console.warn('Redis connection closed in development mode (continuing)');
  } else {
    console.log('Redis connection closed');
  }
});

export default redis;
