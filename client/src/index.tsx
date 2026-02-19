
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { HashRouter } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { SocketProvider } from './contexts/SocketContext';
import 'react-datepicker/dist/react-datepicker.css';
import './index.css';



// --- Global Error Logging ---
const reportError = (error: any, type: string = 'error') => {
  const errorData = {
    message: error.message || String(error),
    stack: error.stack,
    type: type,
    url: window.location.href
  };

  // Use navigator.sendBeacon if available for reliability during unload, else fetch
  try {
    const blob = new Blob([JSON.stringify(errorData)], { type: 'application/json' });
    // Send to port 5000 regardless of hostname
    // Send to configured API URL or relative path
    const baseUrl = import.meta.env.VITE_API_URL || '/api';
    const apiUrl = `${baseUrl}/logs/frontend`;

    navigator.sendBeacon(apiUrl, blob);
  } catch (e) {
    console.error("Failed to report error", e);
  }
};

window.addEventListener('error', (event) => {
  reportError(event.error || event.message, 'uncaught_exception');
});

window.addEventListener('unhandledrejection', (event) => {
  reportError(event.reason || 'Unhandled Promise Rejection', 'unhandled_rejection');
});
// ----------------------------

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

try {
  const root = createRoot(rootElement);

  root.render(
    // React.StrictMode has been removed in previous steps to troubleshoot.
    <HashRouter>
      <AuthProvider>
        <SocketProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </SocketProvider>
      </AuthProvider>
    </HashRouter>
  );
} catch (error) {
  console.error('Error during React root creation or initial render:', error);
  if (rootElement) {
    rootElement.innerHTML = '<div style="color: red; padding: 20px;"><h1>Application Error</h1><p>Failed to initialize the application. Check the console for details.</p><pre>' + (error as Error).stack + '</pre></div>';
  }
}
