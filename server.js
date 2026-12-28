import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import rateLimiterMiddleware from './src/middleware/rateLimiter.js';


const app = express();
const PORT = 3000;

// enable cors
app.use(cors());

// creating http server and attach socket.io
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // allow all
        methods: ["GET", "POST"]
    }
});


// making io accessible gloabally for middleware to use it
app.set('socketio', io);

//log for web socket connection
io.on('connection', (socket) => {
    console.log("New Client Connected : ", socket.id);
});

// global middleware
// every reques to this server must pass though the rateLimiter
app.use(rateLimiterMiddleware);


app.get("/", (req, res) => {
    res.send({
        status: "Success",
        message: "You have access to this protected API",
        timestamp: new Date().toISOString()
    });
});


server.listen(PORT, () => {
    console.log(`Server is running on : https://localhost:${PORT}`);
    console.log(`Web Socket Ready`);
});