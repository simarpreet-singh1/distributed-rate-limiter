import RateLimiterBase from './RateLimiterBase.js';

class TokenBucket extends RateLimiterBase {
    
    async isAllowed(ip, capacity, refillRate) {
        const key = `token_bucket:${ip}`;
        const now = Date.now();
        const requested = 1;

        // LUA SCRIPT: This runs INSIDE Redis as a single atomic operation.
        // It reads, calculates, checks, and updates without letting anyone else interfere.
        const luaScript = `
            local key = KEYS[1]
            local capacity = tonumber(ARGV[1])
            local refill_rate = tonumber(ARGV[2])
            local now = tonumber(ARGV[3])
            local requested = tonumber(ARGV[4])

            -- 1. Get current bucket state
            local info = redis.call('HMGET', key, 'tokens', 'last_updated')
            local tokens = tonumber(info[1])
            local last_updated = tonumber(info[2])

            -- 2. Initialize if user is new
            if tokens == nil then
                tokens = capacity
                last_updated = now
            end

            -- 3. Calculate Refill (Lazy Refill)
            local elapsed = (now - last_updated) / 1000
            local to_add = elapsed * (1 / refill_rate)
            tokens = math.min(capacity, tokens + to_add)

            -- 4. Check Decision
            local allowed = 0
            if tokens >= requested then
                tokens = tokens - requested
                allowed = 1
            end

            -- 5. Save State
            redis.call('HMSET', key, 'tokens', tokens, 'last_updated', now)
            redis.call('EXPIRE', key, 3600) -- Expire in 1 hour

            return { allowed, tokens }
        `;

        // Execute the script
        // eval(script, numKeys, key, arg1, arg2, arg3, arg4)
        const result = await this.client.eval(luaScript, 1, key, capacity, refillRate, now, requested);
        
        // Result comes back as an array: [allowed (1 or 0), tokens_left]
        const isAllowed = result[0] === 1;
        const tokensLeft = result[1];

        return { 
            allowed: isAllowed, 
            count: capacity - tokensLeft, // Used tokens
            ttl: refillRate 
        };
    }
}

export default TokenBucket;