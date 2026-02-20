const jwt = require('jsonwebtoken');
const { SECRET_KEY } = require('./auth');
const cookie = require('cookie');

const socketAuth = (socket, next) => {
    try {
        let token = null;

        // 1. Check Handshake Auth Object (Best Practice)
        if (socket.handshake.auth && socket.handshake.auth.token) {
            token = socket.handshake.auth.token;
        }

        // 2. Check Cookie (Fallback if client uses cookies)
        if (!token && socket.handshake.headers.cookie) {
            const cookies = cookie.parse(socket.handshake.headers.cookie);
            token = cookies.authToken;
        }

        if (!token) {
            return next(new Error('Authentication error: No token provided'));
        }

        jwt.verify(token, SECRET_KEY, (err, decoded) => {
            if (err) {
                return next(new Error('Authentication error: Invalid token'));
            }
            // Attach user to socket instance
            socket.user = decoded;
            next();
        });

    } catch (err) {
        next(new Error('Authentication error: Internal Error'));
    }
};

module.exports = socketAuth;
