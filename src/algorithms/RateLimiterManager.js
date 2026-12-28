// this class manages which algo to use

import FixedWindow from './FixedWindow.js'; 
import TokenBucket from './TokenBucket.js';

class RateLimiterManager {
    /**
     * type - TOKEN_BUCKET or FIXED_WINDOW
     * client - The Redis connection
     */
    static create(type, client) {
        if (type === 'TOKEN_BUCKET') {
            return new TokenBucket(client);
        } 
        else if (type === 'FIXED_WINDOW') {
            return new FixedWindow(client);
        } 
        else {
            throw new Error('Invalid Algorithm Type');
        }
    }
}

export default RateLimiterManager;