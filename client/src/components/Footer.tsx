
import * as React from 'react';
import { Link } from 'react-router-dom';
import Portal from './Portal';
import DynamicIcon from './icons';

interface SupportModalProps {
    onClose: () => void;
}

const SupportModal: React.FC<SupportModalProps> = ({ onClose }) => {
    const modalRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleEscKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [onClose]);

    const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
            onClose();
        }
    };

    return (
        <Portal>
            <div
                className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-modal p-4 animate-fade-in"
                onClick={handleOverlayClick}
            >
                <div ref={modalRef} className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl p-6 w-full max-w-md animate-scale-in relative border border-gray-100 dark:border-slate-700">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
                    >
                        <DynamicIcon name="XMarkIcon" className="w-5 h-5" />
                    </button>

                    <div className="flex flex-col items-center mb-6">
                        <div className="w-14 h-14 bg-teal-custom/10 rounded-full flex items-center justify-center mb-3 text-teal-custom">
                            <DynamicIcon name="HelpIcon" className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold text-text-main dark:text-dark-text-main">Служба поддержки</h3>
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary">Мы всегда готовы помочь!</p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                                <DynamicIcon name="MapPinIcon" className="w-5 h-5" />
                            </div>
                            <div>
                                <span className="text-xs font-semibold text-text-secondary dark:text-dark-text-secondary uppercase tracking-wider">Адрес</span>
                                <p className="text-sm font-medium text-text-main dark:text-dark-text-main mt-0.5">
                                    Казахстан, г. Алматы,<br />
                                    ул. Торекулова 66/2, БЦ "SIRIUS"<br />
                                    4-й этаж, офис 408-410
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">
                            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
                                <DynamicIcon name="ClockIcon" className="w-5 h-5" />
                            </div>
                            <div>
                                <span className="text-xs font-semibold text-text-secondary dark:text-dark-text-secondary uppercase tracking-wider">Режим работы</span>
                                <p className="text-sm font-medium text-text-main dark:text-dark-text-main mt-0.5">
                                    с 8:30 до 17:30 (пн-пт)
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-slate-800 rounded-lg group hover:bg-green-50 dark:hover:bg-green-900/10 transition-colors">
                            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg text-green-600 dark:text-green-400">
                                <DynamicIcon name="PhoneIcon" className="w-5 h-5" />
                            </div>
                            <div className="flex-grow">
                                <span className="text-xs font-semibold text-text-secondary dark:text-dark-text-secondary uppercase tracking-wider">Телефон</span>
                                <a href="tel:+77273560535" className="block text-sm font-bold text-text-main dark:text-dark-text-main mt-0.5 hover:text-teal-custom transition-colors">
                                    +7 (727) 356 05 35
                                </a>
                            </div>
                        </div>

                        <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-slate-800 rounded-lg group hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-colors">
                            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg text-orange-600 dark:text-orange-400">
                                <DynamicIcon name="EnvelopeIcon" className="w-5 h-5" />
                            </div>
                            <div className="flex-grow">
                                <span className="text-xs font-semibold text-text-secondary dark:text-dark-text-secondary uppercase tracking-wider">Email</span>
                                <a href="mailto:info@volmax.kz" className="block text-sm font-bold text-text-main dark:text-dark-text-main mt-0.5 hover:text-teal-custom transition-colors">
                                    info@volmax.kz
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-100 dark:border-slate-700">
                        <button
                            onClick={onClose}
                            className="w-full py-2.5 bg-teal-custom hover:bg-teal-hover text-white rounded-lg font-medium transition-colors shadow-sm"
                        >
                            Закрыть
                        </button>
                    </div>
                </div>
            </div>
        </Portal>
    );
};

interface AboutModalProps {
    onClose: () => void;
}

const AboutModal: React.FC<AboutModalProps> = ({ onClose }) => {
    const modalRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleEscKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [onClose]);

    const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
            onClose();
        }
    };

    return (
        <Portal>
            <div
                className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-modal p-4 animate-fade-in"
                onClick={handleOverlayClick}
            >
                <div ref={modalRef} className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl p-6 w-full max-w-md animate-scale-in relative border border-gray-100 dark:border-slate-700">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
                    >
                        <DynamicIcon name="XMarkIcon" className="w-5 h-5" />
                    </button>

                    <div className="flex flex-col items-center mb-6">
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg text-white">
                            <DynamicIcon name="CodeBracketIcon" className="w-9 h-9" />
                        </div>
                        <h3 className="text-2xl font-bold text-text-main dark:text-dark-text-main">ServiceDesk CRM</h3>
                        <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded mt-2">v1.5.0 (Build 2025)</p>
                    </div>

                    <div className="space-y-4 text-center">
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary leading-relaxed">
                            Единая платформа для управления IT-инфраструктурой, обработки заявок пользователей и учета материальных активов.
                        </p>
                        
                        <div className="grid grid-cols-2 gap-3 mt-4">
                             <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                <p className="text-xs text-text-secondary dark:text-dark-text-secondary uppercase mb-1">Разработчик</p>
                                <p className="text-sm font-semibold text-text-main dark:text-dark-text-main">Yio</p>
                             </div>
                             <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                <p className="text-xs text-text-secondary dark:text-dark-text-secondary uppercase mb-1">Компания</p>
                                <p className="text-sm font-semibold text-text-main dark:text-dark-text-main">VolmaxGroup</p>
                             </div>
                        </div>

                        <div className="pt-4 border-t border-gray-100 dark:border-slate-700">
                             <p className="text-[10px] text-gray-400 dark:text-slate-500">
                                © 2025 All rights reserved.
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-100 dark:border-slate-700">
                        <button
                            onClick={onClose}
                            className="w-full py-2.5 bg-white border border-gray-300 dark:bg-slate-800 dark:border-slate-600 text-text-main dark:text-dark-text-main hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg font-medium transition-colors shadow-sm"
                        >
                            Закрыть
                        </button>
                    </div>
                </div>
            </div>
        </Portal>
    );
};

const Footer: React.FC = () => {
  const [isSupportOpen, setIsSupportOpen] = React.useState(false);
  const [isAboutOpen, setIsAboutOpen] = React.useState(false);

  const handleAboutClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsAboutOpen(true);
  };

  return (
    <>
        <footer className="bg-card-bg dark:bg-dark-card-bg text-text-secondary dark:text-dark-text-secondary text-sm p-4 border-t border-gray-200 dark:border-dark-border mt-auto">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center">
            <div className="mb-2 md:mb-0">
            <span>© 2025 VolmaxGroup - HelpDesk CRM by Yio</span>
            </div>
            <div className="flex space-x-6">
            <Link to="/docs" className="hover:text-teal-custom transition-colors">
                Документация
            </Link>
            <button 
                onClick={() => setIsSupportOpen(true)} 
                className="hover:text-teal-custom transition-colors focus:outline-none"
            >
                Поддержка
            </button>
            <button onClick={handleAboutClick} className="hover:text-teal-custom transition-colors focus:outline-none">
                О системе
            </button>
            </div>
        </div>
        </footer>
        {isSupportOpen && <SupportModal onClose={() => setIsSupportOpen(false)} />}
        {isAboutOpen && <AboutModal onClose={() => setIsAboutOpen(false)} />}
    </>
  );
};

export default Footer;
