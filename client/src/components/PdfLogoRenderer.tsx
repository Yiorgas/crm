
import * as React from 'react';
import CertificateLogo from './CertificateLogo';

/**
 * Hidden renderer for html2canvas PDF logo capture.
 * Rendered outside AuthProvider, so branding is read from localStorage.
 */
const PdfLogoRenderer: React.FC = () => {
    // Since this component is rendered outside the AuthProvider context tree (by ReactDOM.createRoot),
    // we must manually retrieve the branding settings from localStorage and pass them as props.
    const companyName = localStorage.getItem('companyName') || 'Volmax Group';
    const companyLogo = localStorage.getItem('companyLogo');

    return (
        <div style={{ padding: '10px', backgroundColor: 'white', display: 'inline-block' }}>
            <CertificateLogo companyName={companyName} companyLogo={companyLogo} />
        </div>
    );
};

export default PdfLogoRenderer;
