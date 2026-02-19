import * as React from 'react';
import { InstructionItem } from '../types';
import { getBadgeStyles, getAuthUrl } from '../utils/helpers';
import { format } from 'date-fns';
import ru from 'date-fns/locale/ru';
import DynamicIcon from './icons';

// Simple Markdown-like Renderer
const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
    if (!content) return null;

    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let listItems: React.ReactNode[] = [];

    const flushList = () => {
        if (listItems.length > 0) {
            elements.push(<ul key={`ul-${elements.length}`} className="list-disc list-inside space-y-1 my-2 pl-4">{listItems}</ul>);
            listItems = [];
        }
    };

    lines.forEach((line, index) => {
        if (line.startsWith('### ')) {
            flushList();
            elements.push(<h3 key={index} className="text-xl font-semibold text-text-main mt-4 mb-2 border-b pb-1">{line.substring(4)}</h3>);
        } else if (line.startsWith('- ') || line.startsWith('* ')) {
            const itemContent = line.substring(2);
            const parts = itemContent.split(/(`.*?`|(\*\*.*?\*\*)|(__.*?__))/g).filter(Boolean).map((part, i) => {
                if (part.startsWith('`') && part.endsWith('`')) {
                    return <code key={i} className="bg-gray-200 text-gray-800 font-mono text-sm px-1 py-0.5 rounded">{part.slice(1, -1)}</code>;
                }
                if ((part.startsWith('**') && part.endsWith('**')) || (part.startsWith('__') && part.endsWith('__'))) {
                    return <strong key={i} className="text-text-main">{part.slice(2, -2)}</strong>;
                }
                return part;
            });
            listItems.push(<li key={index} className="text-text-secondary">{parts}</li>);
        } else if (line.trim() === '') {
            flushList();
        } else {
            flushList();
            const parts = line.split(/(`.*?`|(\*\*.*?\*\*)|(__.*?__))/g).filter(Boolean).map((part, i) => {
                if (part.startsWith('`') && part.endsWith('`')) {
                    return <code key={i} className="bg-gray-200 text-gray-800 font-mono text-sm px-1 py-0.5 rounded">{part.slice(1, -1)}</code>;
                }
                if ((part.startsWith('**') && part.endsWith('**')) || (part.startsWith('__') && part.endsWith('__'))) {
                    return <strong key={i} className="text-text-main">{part.slice(2, -2)}</strong>;
                }
                return part;
            });
            elements.push(<p key={index} className="text-text-secondary leading-relaxed my-2">{parts}</p>);
        }
    });

    flushList(); // Add any remaining list items

    return <>{elements}</>;
};

export const InstructionContentView: React.FC<{ instruction: InstructionItem }> = ({ instruction }) => {
    return (
        <div className="space-y-4">
            {/* Metadata Section */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg border">
                <div>
                    <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Категория</h4>
                    <p style={getBadgeStyles(instruction.category_color)} className="mt-1 px-2 py-0.5 text-xs font-semibold rounded-full inline-block">{instruction.category_name}</p>
                </div>
                <div>
                    <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Автор</h4>
                    <p className="mt-1 text-sm text-text-main">{instruction.author_name}</p>
                </div>
                <div>
                    <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Версия</h4>
                    <p className="mt-1 text-sm text-text-main">{instruction.instruction_version}</p>
                </div>
                <div>
                    <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Обновлено</h4>
                    <p className="mt-1 text-sm text-text-main">{format(new Date(instruction.instruction_updated_at), 'd MMMM yyyy', { locale: ru })}</p>
                </div>
            </div>

            {/* Content Section */}
            <div className="text-base">
                <MarkdownRenderer content={instruction.instruction_content} />
            </div>

            {/* Screenshots Section */}
            {instruction.screenshots && instruction.screenshots.length > 0 && (
                <div className="pt-4 border-t">
                    <h4 className="text-lg font-semibold text-text-main mb-2">Скриншоты</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {instruction.screenshots.map(ss => (
                            <div key={ss.id} className="border rounded-lg overflow-hidden">
                                <img src={getAuthUrl(ss.screenshot_url)} alt={`Screenshot ${ss.screenshot_order}`} className="w-full h-auto" />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
