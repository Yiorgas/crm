import * as React from 'react';
import * as ReactDOM from 'react-dom';

/**
 * A reusable component to render its children into a portal attached to document.body.
 * This is essential for modals, tooltips, and other overlays to avoid z-index and
 * overflow issues from parent containers.
 */
const Portal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    // This effect runs on the client side after the component mounts.
    // This ensures that `document.body` is available.
    setMounted(true);

    // When the component unmounts, we do nothing here, as React will handle
    // removing the portal content from the DOM automatically.
    return () => setMounted(false);
  }, []);

  // Return null on the server or during the initial client-side render
  // before the component has mounted, to prevent hydration mismatches.
  if (!mounted) {
    return null;
  }

  return ReactDOM.createPortal(
    children,
    document.body
  );
};

export default Portal;
