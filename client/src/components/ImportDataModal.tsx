import React, { useState, useCallback, useRef } from 'react';
import DynamicIcon from './icons';
import { importRequestsFromFile, ImportResult } from '../services/api/import.api';

interface ImportDataModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

type ImportStage = 'idle' | 'uploading' | 'done' | 'error';

const ImportDataModal: React.FC<ImportDataModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const [file, setFile] = useState<File | null>(null);
    const [stage, setStage] = useState<ImportStage>('idle');
    const [result, setResult] = useState<ImportResult | null>(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const reset = useCallback(() => {
        setFile(null);
        setStage('idle');
        setResult(null);
        setErrorMessage('');
        setDragOver(false);
    }, []);

    const handleClose = useCallback(() => {
        reset();
        onClose();
    }, [reset, onClose]);

    const handleFileSelect = useCallback((selectedFile: File | null) => {
        if (selectedFile) {
            setFile(selectedFile);
            setStage('idle');
            setResult(null);
            setErrorMessage('');
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) handleFileSelect(droppedFile);
    }, [handleFileSelect]);

    const handleImport = useCallback(async () => {
        if (!file) return;
        setStage('uploading');
        setErrorMessage('');
        try {
            const res = await importRequestsFromFile(file);
            setResult(res);
            setStage('done');
            if (res.imported > 0) {
                onSuccess();
            }
        } catch (err: any) {
            setErrorMessage(err.message || 'Неизвестная ошибка');
            setStage('error');
        }
    }, [file, onSuccess]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={handleClose}>
            <div className="relative w-full max-w-lg mx-4 bg-white dark:bg-slate-800 rounded-xl shadow-2xl" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-slate-700">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Импорт заявок из Excel
                    </h2>
                    <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                        <DynamicIcon name="XMarkIcon" className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-5 space-y-4">
                    {/* Expected columns info */}
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                        <p className="text-sm text-blue-800 dark:text-blue-300 font-medium mb-1">Ожидаемые столбцы в Excel:</p>
                        <p className="text-xs text-blue-600 dark:text-blue-400">
                            Номер заявки · Тема · Описание · Инициатор · Отдел · Специалист · Категория · Приоритет · Статус · Дата создания · Дата закрытия
                        </p>
                    </div>

                    {/* Drag & Drop zone */}
                    <div
                        className={`relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl transition-colors cursor-pointer
                            ${dragOver
                                ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
                                : 'border-gray-300 dark:border-slate-600 hover:border-teal-400 dark:hover:border-teal-500'
                            }`}
                        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".xlsx,.xls,.csv"
                            className="hidden"
                            onChange={e => handleFileSelect(e.target.files?.[0] || null)}
                        />
                        <DynamicIcon name="UploadCloudIcon" className="w-10 h-10 text-gray-400 dark:text-slate-500 mb-3" />
                        {file ? (
                            <div className="text-center">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">{file.name}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    {(file.size / 1024).toFixed(1)} КБ
                                </p>
                            </div>
                        ) : (
                            <div className="text-center">
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Перетащите файл сюда или <span className="text-teal-600 dark:text-teal-400 font-medium">нажмите для выбора</span>
                                </p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                    .xlsx, .xls или .csv (до 10 МБ)
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Progress / Results */}
                    {stage === 'uploading' && (
                        <div className="flex items-center justify-center space-x-3 p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                            <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                            <span className="text-sm text-gray-600 dark:text-gray-300">Импорт данных...</span>
                        </div>
                    )}

                    {stage === 'done' && result && (
                        <div className="space-y-3">
                            <div className={`p-4 rounded-lg ${(result.errors > 0 || result.skipped > 0) ? 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800' : 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'}`}>
                                <p className={`text-sm font-medium ${(result.errors > 0 || result.skipped > 0) ? 'text-yellow-800 dark:text-yellow-300' : 'text-green-800 dark:text-green-300'}`}>
                                    ✅ Импортировано: {result.imported} заявок
                                    {result.skipped > 0 && ` · ⏭️ Пропущено: ${result.skipped}`}
                                    {result.errors > 0 && ` · ⚠️ Ошибок: ${result.errors}`}
                                </p>
                            </div>
                            {result.details.skipped?.length > 0 && (
                                <div className="max-h-40 overflow-y-auto p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
                                    <p className="text-xs font-medium text-orange-800 dark:text-orange-300 mb-2">Пропущенные строки:</p>
                                    {result.details.skipped.map((s, i) => (
                                        <p key={i} className="text-xs text-orange-600 dark:text-orange-400">
                                            Строка {s.row}: {s.reason}
                                        </p>
                                    ))}
                                </div>
                            )}
                            {result.details.errors?.length > 0 && (
                                <div className="max-h-40 overflow-y-auto p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                    <p className="text-xs font-medium text-red-800 dark:text-red-300 mb-2">Ошибки по строкам:</p>
                                    {result.details.errors.map((e, i) => (
                                        <p key={i} className="text-xs text-red-600 dark:text-red-400">
                                            Строка {e.row}: {e.error}
                                        </p>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {stage === 'error' && (
                        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                            <p className="text-sm text-red-800 dark:text-red-300">{errorMessage}</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-slate-700">
                    <button
                        onClick={handleClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-md hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                    >
                        {stage === 'done' ? 'Закрыть' : 'Отмена'}
                    </button>
                    {stage !== 'done' && (
                        <button
                            onClick={handleImport}
                            disabled={!file || stage === 'uploading'}
                            className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-teal-custom rounded-md hover:bg-teal-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <DynamicIcon name="UploadCloudIcon" className="w-4 h-4" />
                            <span>Импортировать</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImportDataModal;
