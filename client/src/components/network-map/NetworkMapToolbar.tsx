
import * as React from 'react';
import DynamicIcon from '../icons';

interface ToolbarProps {
    zoomLevel: number;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onResetZoom: () => void;
    onSave: () => void;
    isSaving: boolean;
    isConnecting: boolean;
    onToggleConnectionMode: () => void;
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
    onExport: () => void;
}

const NetworkMapToolbar: React.FC<ToolbarProps> = ({ 
    zoomLevel, onZoomIn, onZoomOut, onResetZoom, onSave, isSaving, 
    isConnecting, onToggleConnectionMode,
    canUndo, canRedo, onUndo, onRedo, onExport
}) => {
    return (
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
            {/* Zoom Controls */}
            <div className="bg-white dark:bg-dark-card-bg rounded-lg shadow-md border border-gray-200 dark:border-dark-border p-1 flex flex-col gap-1">
                <button 
                    onClick={onZoomIn} 
                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded text-gray-600 dark:text-slate-300" 
                    title="Приблизить"
                >
                    <DynamicIcon name="PlusIcon" className="w-5 h-5" />
                </button>
                <button 
                    onClick={onZoomOut} 
                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded text-gray-600 dark:text-slate-300" 
                    title="Отдалить"
                >
                    <DynamicIcon name="XMarkIcon" className="w-5 h-5 transform rotate-45" /> {/* Minus proxy */}
                </button>
                <button 
                    onClick={onResetZoom} 
                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded text-gray-600 dark:text-slate-300 border-t dark:border-slate-600 mt-1" 
                    title="Сброс"
                >
                    <span className="text-xs font-bold">{Math.round(zoomLevel * 100)}%</span>
                </button>
            </div>

            {/* History Controls */}
            <div className="bg-white dark:bg-dark-card-bg rounded-lg shadow-md border border-gray-200 dark:border-dark-border p-1 flex flex-col gap-1">
                <button 
                    onClick={onUndo} 
                    disabled={!canUndo}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded text-gray-600 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed" 
                    title="Отменить (Ctrl+Z)"
                >
                    <DynamicIcon name="ArrowUturnLeftIcon" className="w-5 h-5" />
                </button>
                <button 
                    onClick={onRedo} 
                    disabled={!canRedo}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded text-gray-600 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed" 
                    title="Повторить (Ctrl+Y)"
                >
                    <DynamicIcon name="ArrowUturnLeftIcon" className="w-5 h-5 transform -scale-x-100" />
                </button>
            </div>

            {/* Tools */}
            <div className="bg-white dark:bg-dark-card-bg rounded-lg shadow-md border border-gray-200 dark:border-dark-border p-1 flex flex-col gap-1">
                 <button 
                    onClick={onToggleConnectionMode} 
                    className={`p-2 rounded transition-colors ${isConnecting ? 'bg-teal-custom text-white' : 'hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-300'}`}
                    title="Режим соединения (C)"
                >
                    <DynamicIcon name="ShareIcon" className="w-5 h-5" />
                </button>
                <button 
                    onClick={onExport} 
                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded text-gray-600 dark:text-slate-300"
                    title="Скачать изображение"
                >
                    <DynamicIcon name="PhotoIcon" className="w-5 h-5" />
                </button>
            </div>

            <button 
                onClick={onSave} 
                disabled={isSaving}
                className="bg-teal-custom hover:bg-teal-hover text-white p-3 rounded-lg shadow-md transition-colors flex items-center justify-center"
                title="Сохранить карту"
            >
                {isSaving ? <DynamicIcon name="CogIcon" className="w-5 h-5 animate-spin" /> : <DynamicIcon name="CheckCircleIcon" className="w-5 h-5" />}
            </button>
        </div>
    );
};

export default NetworkMapToolbar;
