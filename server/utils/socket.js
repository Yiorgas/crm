const { ROLES } = require('../config/constants'); // Ensure constants are imported or defined if missing. Actually constants usually in ../config/constants.js

// Mock constants if file doesn't exist yet, but audit showed it likely does or we should check.
// Checking audit trace... ROLES were used in routes/requests.js via ../config/constants.
// So safe to require.

let io;

const init = (socketIoInstance) => {
    io = socketIoInstance;

    io.on('connection', (socket) => {
        const user = socket.user;
        if (!user) return; // Should be handled by middleware, but safety check.

        console.log(`User connected: ${user.name} (${user.role})`);

        // Join personal room
        socket.join(`user:${user.id}`);

        // Join role-based rooms
        if (user.role === 'Администратор' || user.role === 'Руководитель') {
            socket.join('admin_dashboard');
        }
        if (user.role === 'Специалист') {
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
