// config object file

export default {
    // change this string to switch to diff algo
    // Options: 'TOKEN_BUCKET', 'FIXED_WINDOW'
    algorithmType: 'TOKEN_BUCKET', 

    // Settings for Token Bucket
    tokenBucket: {
        capacity: 5,
        refillRate: 10 // 1 token every 10s
    },

    // Settings for Fixed Window
    fixedWindow: {
        limit: 5,
        windowSize: 60 // 5 reqs per 60s
    }
};