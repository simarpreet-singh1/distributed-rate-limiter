# Distributed API Rate Limiter

A high-concurrency, distributed rate-limiting library for Node.js. I built this to understand how to protect APIs against **Race Conditions** and **DoS (Denial of Service)** attacks using Redis and Lua Scripts.

## Why I built this?
I wanted to solve the concurrency issues that occur when attackers or high-traffic bursts hit an API at the exact same millisecond. Standard counters fail in this scenario, so I implemented a **Token Bucket** algorithm using atomic Lua scripts to ensure data consistency.

## Features
- **Distributed State:** Synchronizes limits across multiple servers using Redis (prevents bypass via load balancers).
- **Race Condition Proof:** Uses custom **Lua Scripts** to ensure atomic operations.
- **Real-Time Dashboard:** A React UI to visualize blocked requests (429) vs. allowed traffic (200) live.
- **Security:** Mitigates Brute Force and API Spam attacks.

## Tech Stack
- **Backend:** Node.js, Express, Redis (ioredis)
- **Frontend:** React, Recharts, Socket.io
- **Concurrency:** Lua Scripting

## Installation & Usage
### 1. Run the Demo (Server + Dashboard)
1. **Start Redis:**
   ```bash
   redis-server
   ```
2. **Start Backend:**
    ```bash
    npm install
    node server.js
    ```
3. **Start Dashboard:**
    ```bash
    cd dashboard
    npm install
    npm run dev
    ```

### 2. Use as a Library (in your own code)

You can import the rate limiter directly into your project:

```javascript
import { rateLimiter } from './distributed-rate-limiter';

app.use(rateLimiter);
```

## Configuration
You can easily switch between algorithms or adjust rate limits by editing `src/config/limiterConfig.js`.

```javascript
export default {
    // Switch between 'TOKEN_BUCKET' and 'FIXED_WINDOW'
    algorithmType: 'TOKEN_BUCKET', 

    // Token Bucket Settings (Best for allowing bursts)
    tokenBucket: {
        capacity: 5,      // Max tokens (burst size)
        refillRate: 10    // Refill 1 token every 10 seconds
    },

    // Fixed Window Settings (Best for strict limits)
    fixedWindow: {
        limit: 5,         // Max requests
        windowSize: 60    // Per 60 seconds
    }
};
```


## Algorithms Implemented

|**Algorithm**|**Best For**|**Implementation**|
|---|---|---|
|**Token Bucket**|Allowing short bursts while maintaining an average rate|Lua Script (Atomic)|
|**Fixed Window**|Hard limits (e.g., 1000 req/hr)|Redis Counters|
