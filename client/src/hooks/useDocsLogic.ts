import { useState } from 'react';
import { docsSections, DocSection } from '../data/docsContent';

export const useDocsLogic = () => {
    const [activeSectionId, setActiveSectionId] = useState('intro');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const activeSection: DocSection = docsSections.find(s => s.id === activeSectionId) || docsSections[0];

    const handleMenuClick = (id: string) => {
        setActiveSectionId(id);
        setIsMobileMenuOpen(false);
    };

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(prev => !prev);
    };

    return {
        activeSectionId,
        isMobileMenuOpen,
        activeSection,
        docsSections,
        handleMenuClick,
        toggleMobileMenu
    };
};
