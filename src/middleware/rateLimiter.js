import redisClient from "../config/redis.js";
import RateLimiterManager from "../algorithms/RateLimiterManager.js";
import config from "../config/limiterConfig.js";


const limiterAlgorithm = RateLimiterManager.create(config.algorithmType, redisClient)

const rateLimiterMiddleware = async (req, res, next) => {
    // ignore socket.io internal requests
    if (req.path.startsWith('/socket.io/')) {
        return next();
    }

    const ip = req.ip || req.connection.remoteAddress || "127.0.0.1";

    const io = req.app.get('socketio');

    try {

        let result;

        if (config.algorithmType === 'TOKEN_BUCKET') {
            const { capacity, refillRate } = config.tokenBucket;
            result = await limiterAlgorithm.isAllowed(ip, capacity, refillRate);
        }
        else if (config.algorithmType === 'FIXED_WINDOW') {
            const { limit, windowSize } = config.fixedWindow;
            result = await limiterAlgorithm.isAllowed(ip, limit, windowSize);
        }

        if (!result.allowed) {

            // to tell the ui that someone is blocked
            if (io) {
                io.emit("traffic_update", {
                    ip: ip,
                    status: "BLOCKED",
                    timestamp: new Date().toLocaleDateString()
                });
            }

            return res.status(429).json({
                error: "Too Many Requests",
                message: "You have been rate limited.",
                algorithm: config.algorithmType
            });
        }

        // tell ui someone passed
        if (io) {
            io.emit("traffic_update", {
                ip: ip,
                status: "ALLOWED",
                timestamp: new Date().toLocaleDateString()
            });
        }

        // adding header for user status
        res.setHeader('X-RateLimit-Remaining', result.count);
        next();

    } catch (error) {
        console.log("Middleware Error : ", error);
        next(); // passes to the next middleware if redis fail it passes to next middleware  
    }
}

export default rateLimiterMiddleware;