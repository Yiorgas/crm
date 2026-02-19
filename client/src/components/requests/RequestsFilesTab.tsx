import React from 'react';
import DynamicIcon from '../icons';
import { RequestAttachment } from '../../types';

interface RequestsFilesTabProps {
    isNewMode: boolean;
    isGuest: boolean;
    attachments: RequestAttachment[];
    onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onDelete: (id: string) => void;
    fileInputRef: React.RefObject<HTMLInputElement>;
}

const RequestsFilesTab: React.FC<RequestsFilesTabProps> = ({
    isNewMode,
    isGuest,
    attachments,
    onUpload,
    onDelete,
    fileInputRef
}) => {
    return (
        <div className="space-y-4">
            {isNewMode ? (
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-md text-sm text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800 flex items-start">
                    <DynamicIcon name="InformationCircleIcon" className="w-5 h-5 mr-2 flex-shrink-0" />
                    <span>Пожалуйста, сначала <strong>сохраните заявку</strong>. После этого вы сможете прикрепить к ней необходимые файлы (скриншоты, документы).</span>
                </div>
            ) : (
                <>
                    {!isGuest && (
                        <div className="flex items-center justify-center w-full">
                            <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 border-gray-300 dark:border-slate-600 transition-colors">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <DynamicIcon name="UploadCloudIcon" className="w-8 h-8 mb-2 text-teal-custom" />
                                    <p className="mb-2 text-sm text-text-main dark:text-dark-text-main"><span className="font-semibold">Нажмите для загрузки</span> или перетащите файл</p>
                                    <p className="text-xs text-text-secondary dark:text-dark-text-secondary">PNG, JPG, PDF (до 5MB)</p>
                                </div>
                                <input id="file-upload" ref={fileInputRef} type="file" className="hidden" onChange={onUpload} />
                            </label>
                        </div>
                    )}

                    {attachments.length > 0 ? (
                        <div className="mt-4">
                            <h4 className="text-xs font-semibold text-text-secondary dark:text-dark-text-secondary uppercase tracking-wider mb-2">Прикрепленные файлы ({attachments.length})</h4>
                            <ul className="divide-y divide-gray-100 dark:divide-slate-700 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-100 dark:border-slate-700">
                                {attachments.map(file => (
                                    <li key={file.id} className="px-4 py-3 flex items-center justify-between hover:bg-gray-100 dark:hover:bg-slate-700/50 transition-colors">
                                        <a href={file.attachment_url} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-3 text-sm text-teal-custom hover:underline truncate mr-4">
                                            <div className="p-2 bg-white dark:bg-slate-700 rounded shadow-sm">
                                                <DynamicIcon name="PaperclipIcon" className="w-4 h-4 text-gray-500" />
                                            </div>
                                            <span className="truncate font-medium">{file.attachment_filename}</span>
                                        </a>
                                        {!isGuest && (
                                            <button
                                                type="button"
                                                onClick={() => onDelete(file.id)}
                                                className="p-2 text-red-500 rounded-full hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                                                title="Удалить файл"
                                            >
                                                <DynamicIcon name="TrashIcon" className="w-5 h-5" />
                                            </button>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <div className="inline-flex items-center justify-center p-3 bg-gray-100 dark:bg-slate-800 rounded-full mb-3">
                                <DynamicIcon name="PaperclipIcon" className="w-6 h-6 text-gray-400" />
                            </div>
                            <p className="text-sm text-text-secondary dark:text-dark-text-secondary">Нет прикрепленных файлов.</p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default RequestsFilesTab;
