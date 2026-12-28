import RateLimiterBase from "./RateLimiterBase.js";

class FixedWindow extends RateLimiterBase {

    async isAllowed(ip, limit, windowSize) {
        const key = `fixed_window:${ip}`;

        // increase the count of the key in redis if not exists else create it and increase the count
        const currentCount = await this.client.incr(key);

        // if the currentCount is 1 i.e the first request, then start the counter
        // and then delte this key after the windowSize seconds
        if (currentCount == 1) {
            await this.client.expire(key, windowSize);
        }

        // check whether to allow the request or not
        // chekcing the number and the allowed limit
        if (currentCount > limit) {
            // Block the current user
            return {
                allowed: false,
                count: currentCount,
                // sending the ttl from redis
                ttl: await this.client.ttl(key)
            }
        }

        // else allow the user
        return {
            allowed: true,
            count: currentCount,
            ttl: await this.client.ttl(key)
        }
    }
}


export default FixedWindow;