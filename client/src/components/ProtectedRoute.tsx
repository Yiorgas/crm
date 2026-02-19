
import * as React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { SpecialistRole } from '../types';

interface ProtectedRouteProps {
    children: React.ReactElement;
    routePath: string; // The path this route represents (e.g., '/settings')
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, routePath }) => {
    const { isAuthenticated, specialist, guestVisibilityConfig } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Role-Based Check for Guests
    if (specialist?.specialist_role === SpecialistRole.Guest) {
        // Check if the guest is allowed to see this specific route
        // If config is undefined for this path, assume restricted (false) unless it's home
        const isAllowed = guestVisibilityConfig[routePath] === true;
        
        if (!isAllowed) {
            // Redirect to home or show a dedicated 403 page. 
            // For now, redirecting to home is safer UX.
            return <Navigate to="/" replace />;
        }
    }

    return children;
};

export default ProtectedRoute;
