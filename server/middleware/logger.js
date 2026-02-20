const logger = require('../config/logger');

const loggerMiddleware = (req, res, next) => {
    const start = Date.now();
    const { method, originalUrl } = req;

    // Log request processing on finish
    res.on('finish', () => {
        const duration = Date.now() - start;
        const statusCode = res.statusCode;
        const msg = `${method} ${originalUrl} ${statusCode} ${duration}ms`;

        if (statusCode >= 400) {
            logger.error(msg);
        } else {
            logger.info(msg);
        }
    });

    next();
};

module.exports = loggerMiddleware;
