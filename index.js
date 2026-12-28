import rateLimiterMiddleware from './src/middleware/rateLimiter.js';
import RateLimiterManager from './src/algorithms/RateLimiterManager.js';

export const rateLimiter = rateLimiterMiddleware;
export const AlgorithmManager = RateLimiterManager;

export default { rateLimiter, AlgorithmManager };