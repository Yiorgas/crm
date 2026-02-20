const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error("FATAL ERROR: JWT_SECRET is not set in .env");
}
const SECRET_KEY = JWT_SECRET;

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    // Strict Clean: Only Header or Cookie
    const token = (authHeader && authHeader.split(' ')[1]) || req.cookies.authToken;

    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) return res.sendStatus(401);

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Доступ запрещен: недостаточно прав' });
        }
        next();
    };
};

module.exports = {
    authenticateToken,
    authorizeRoles,
    SECRET_KEY
};
