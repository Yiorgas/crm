const { ROLES } = require('../config/constants');
const logger = require('../config/logger');

let io;

const init = (socketIoInstance) => {
    io = socketIoInstance;

    io.on('connection', (socket) => {
        const user = socket.user;
        if (!user) return; // Should be handled by middleware, but safety check.

        logger.info(`User connected: ${user.name} (${user.role})`);

        // Join personal room
        socket.join(`user:${user.id}`);

        // Join role-based rooms
        if (user.role === ROLES.ADMIN || user.role === ROLES.MANAGER) {
            socket.join('admin_dashboard');
        }
        if (user.role === ROLES.SPEC) {
            socket.join('specialist_dashboard');
        }

        socket.on('disconnect', () => {
            // console.log('Client disconnected:', socket.id); // Optional logging
        });
    });
};

/**
 * Emit event to specific targets
 * @param {string} event 
 * @param {object} data 
 * @param {object} options { room: string, userId: string } 
 */
const emitEvent = (event, data, options = {}) => {
    if (!io) return;

    if (options.room) {
        io.to(options.room).emit(event, data);
    } else if (options.userId) {
        io.to(`user:${options.userId}`).emit(event, data);
    } else {
        // Default: broadcast to all authenticated users (or specific shared rooms if needed)
        // For requests, we usually want admins + specialists to see them.
        io.to('admin_dashboard').to('specialist_dashboard').emit(event, data);
    }
};

module.exports = {
    init,
    emitEvent
};
