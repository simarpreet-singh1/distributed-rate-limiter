import Redis from "ioredis";


const redisClient = new Redis({
    host: "localhost", // docker container ip
    port: 6379,

    // retry
    retryStrategy: times => {
        const delay = Math.min(times * 50, 2000);
        return delay;
    }
});


redisClient.on("connect", ()=>{
    console.log("[Redis] Connection established successfully ");
});


redisClient.on("error",()=> {
    console.error("[Redis] Error occurred",error);
});

export default redisClient;