class RateLimiterBase {
    constructor(client){
        this.client = client; // redis connection
    }
    
    /**
     * Every rate limiter must implement this method 
     * Parameters it takes :
     * ip : the user ip address
     * limit :  maximum request allowed
     * windowSize : time window in seconds
     * This function will return : true if allowed else false;
     */
    async isAllowed(ip , limit, windowSize){
        throw new Error("Method 'isAllowed ()' not implemented yet. Must be implemented");
    }
}

export default RateLimiterBase;