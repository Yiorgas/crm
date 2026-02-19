
import * as React from 'react';
import { AuthContext } from '../contexts/AuthContext';

interface CertificateLogoProps {
    companyName?: string;
    companyLogo?: string | null;
    centered?: boolean;
}

const CertificateLogo: React.FC<CertificateLogoProps> = (props) => {
  const context = React.useContext(AuthContext);
  
  // Priority: Props -> Context -> Default
  const name = props.companyName || context?.companyName || 'Volmax Group';
  const logo = props.companyLogo ?? context?.companyLogo;
  const isCentered = props.centered;

  if (logo) {
      return (
          <div className={`flex ${isCentered ? 'justify-center w-full' : ''}`}>
            {/* Increased height to h-20 (80px) for better visibility on documents */}
            <img src={logo} alt={name} className="h-20 w-auto object-contain" />
          </div>
      );
  }

  // Text splitting logic
  const parts = name.split(' ');
  const first = parts[0];
  const rest = parts.slice(1).join(' ');

  const containerClass = isCentered 
    ? "flex flex-col items-center justify-center w-full" 
    : "flex items-center space-x-3";

  const textContainerClass = isCentered
    ? "flex flex-col items-center mt-2"
    : "flex flex-col";

  const IconPart = (
      <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
          <div className="absolute w-7 h-7 bg-white border-2 border-sky-400 rounded-md">
              <div className="absolute w-4 h-4 border-2 border-teal-500 rounded-sm top-1 left-1"></div>
          </div>
          <div className="absolute w-3 h-3 border-2 border-sky-400 rounded-sm -top-1 -right-1"></div>
          <div className="absolute w-3 h-3 border-2 border-teal-500 rounded-sm -bottom-1 -left-1"></div>
      </div>
  );

  return (
    <div className={containerClass}>
      {/* If centered, Icon goes first (top) */}
      {isCentered && IconPart}

      <div className={textContainerClass}>
        <div className="flex items-baseline">
            <span className="text-4xl font-black text-gray-800 tracking-tighter leading-none">{first}</span>
            {rest && <span className="text-4xl font-light text-gray-600 tracking-tight leading-none ml-1">{rest}</span>}
        </div>
        <p className="text-[9px] text-gray-500 tracking-[0.2em] uppercase">
            IT Services & Consulting
        </p>
      </div>

      {/* If not centered, Icon goes last (right) as per original design */}
      {!isCentered && IconPart}
    </div>
  );
};

export default CertificateLogo;
