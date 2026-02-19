const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { query } = require('../config/db');
const { SECRET_KEY } = require('../middleware/auth');

const router = express.Router();

// Brute-force protection: max 5 login attempts per IP per 15 minutes
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: { error: 'Слишком много попыток входа. Попробуйте через 15 минут.' },
    standardHeaders: true,
    legacyHeaders: false,
});

router.post('/login', loginLimiter, async (req, res) => {
    const { login, password } = req.body;
    try {
        const { rows } = await query('SELECT * FROM specialists WHERE specialist_login = $1 AND is_deleted = false', [login]);
        if (rows.length === 0) return res.status(401).json({ error: 'Неверный логин или пароль' });

        const user = rows[0];
        const validPassword = await bcrypt.compare(password, user.specialist_password_hash);
        if (!validPassword) return res.status(401).json({ error: 'Неверный логин или пароль' });

        // Generate Token
        const token = jwt.sign(
            { id: user.id, role: user.specialist_role, name: user.specialist_name },
            SECRET_KEY,
            { expiresIn: '24h' }
        );

        // Update last login
        await query('UPDATE specialists SET specialist_last_login_at = CURRENT_TIMESTAMP WHERE id = $1', [user.id]);

        // Set HttpOnly Cookie
        res.cookie('authToken', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });

        // Return user info (excluding hash) and token
        const { specialist_password_hash, ...userData } = user;
        res.json({ token, user: userData });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/logout', (req, res) => {
    res.clearCookie('authToken');
    res.json({ success: true });
});


module.exports = router;
