let io;

const init = (socketIoInstance) => {
    io = socketIoInstance;
};

const emitEvent = (event, data) => {
    if (io) {
        io.emit(event, data);
    }
};

module.exports = {
    init,
    emitEvent
};
