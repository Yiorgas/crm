const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { z } = require('zod');
require('dotenv').config();

const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-it-in-prod';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST']
  }
});

const port = process.env.PORT || 5000;

// --- Logging Setup ---
const LOG_DIR = __dirname;
const SERVER_ERR_LOG = path.join(LOG_DIR, 'server_err.log');
const FRONT_ERR_LOG = path.join(LOG_DIR, 'front_err.log');

// Helper to write to log file
const writeLog = (filePath, message) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}
`;
    fs.appendFile(filePath, logMessage, (err) => {
        if (err) console.error('Failed to write log:', err);
    });
};

// Override console.error to write to file
const originalConsoleError = console.error;
console.error = (...args) => {
    const msg = args.map(a => (a instanceof Error ? a.stack : JSON.stringify(a))).join(' ');
    writeLog(SERVER_ERR_LOG, msg);
    originalConsoleError.apply(console, args);
};

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Endpoint to receive frontend logs (placed after json middleware)
app.post('/api/logs/frontend', (req, res) => {
    const { message, stack, type, url } = req.body;
    const logEntry = `[${type.toUpperCase()}] URL: ${url} | Msg: ${message} | Stack: ${stack || 'N/A'}`;
    writeLog(FRONT_ERR_LOG, logEntry);
    res.sendStatus(200);
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Auth Middleware ---
