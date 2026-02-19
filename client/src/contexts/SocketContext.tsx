
import * as React from 'react';
import { io, Socket } from 'socket.io-client';

interface SocketContextType {
    socket: Socket | null;
}

export const SocketContext = React.createContext<SocketContextType>({ socket: null });

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [socket, setSocket] = React.useState<Socket | null>(null);

    React.useEffect(() => {
        const getSocketUrl = () => {
            if (import.meta.env.VITE_API_URL) {
                try {
                    return new URL(import.meta.env.VITE_API_URL).origin;
                } catch (e) {
                    console.error("Invalid VITE_API_URL", e);
                }
            }
            return window.location.origin;
        };
        const socketUrl = getSocketUrl();
        const newSocket = io(socketUrl);
        setSocket(newSocket);

        return () => {
            newSocket.close();
        };
    }, []);

    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => React.useContext(SocketContext);
