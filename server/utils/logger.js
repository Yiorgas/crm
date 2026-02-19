const fs = require('fs');
const path = require('path');

const LOG_DIR = path.resolve(__dirname, '../../'); // Root dir
const SERVER_ERR_LOG = path.join(LOG_DIR, 'server_err.log');
const FRONT_ERR_LOG = path.join(LOG_DIR, 'front_err.log');

// Helper to write to log file
const writeLog = (filePath, message) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;

    // Ensure log file exists or append
    fs.appendFile(filePath, logMessage, (err) => {
        if (err) process.stdout.write(`Failed to write log: ${err}\n`);
    });
};

const setupConsoleOverride = () => {
    const originalConsoleError = console.error;
    console.error = (...args) => {
        const msg = args.map(a => (a instanceof Error ? a.stack : JSON.stringify(a))).join(' ');
        writeLog(SERVER_ERR_LOG, msg);
        originalConsoleError.apply(console, args);
    };
};

module.exports = {
    writeLog,
    setupConsoleOverride,
    SERVER_ERR_LOG,
    FRONT_ERR_LOG
};
