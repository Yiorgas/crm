// Shared CORS configuration for Express and Socket.IO
const corsOptions = {
    origin: (origin, callback) => {
        const allowedOrigins = [process.env.CLIENT_URL || 'http://localhost:3000'];
        // Allow requests with no origin (mobile apps, curl, same-origin)
        if (!origin) return callback(null, true);

        // Allow listed origins + any local network IP on port 3000
        if (allowedOrigins.indexOf(origin) !== -1 || /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:3000$/.test(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization']
};

module.exports = corsOptions;
