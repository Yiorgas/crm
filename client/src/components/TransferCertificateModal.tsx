
import * as React from 'react';
import DynamicIcon from './icons';
import { format } from 'date-fns';
import ru from 'date-fns/locale/ru';
import Portal from './Portal';
import { EquipmentItem } from '../types';
import CertificateLogo from './CertificateLogo';

interface CertificateData {
    equipment: EquipmentItem;
    oldResponsibleName: string;
    oldResponsibleCompany: string;
    newResponsibleName: string;
    newResponsibleCompany: string;
    date: Date;
}

interface EditableCertificateData {
    city: string;
    actNumber: string;
    date: Date;
    fromPerson: string;
    fromCompany: string;
    toPerson: string;
    toCompany: string;
    equipmentDisplayName: string;
    equipmentSerial: string;
    equipmentInventory: string;
    equipmentNote: string;
}

interface TransferCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  certificateData: CertificateData;
}

const TransferCertificateModal: React.FC<TransferCertificateModalProps> = ({ isOpen, onClose, certificateData }) => {
    const modalRef = React.useRef<HTMLDivElement>(null);
    const contentRef = React.useRef<HTMLDivElement>(null);
    const [editableData, setEditableData] = React.useState<EditableCertificateData | null>(null);
    const [isProcessing, setIsProcessing] = React.useState(false);

    React.useEffect(() => {
        if (isOpen && certificateData) {
            // Generate Act Number Logic
            const date = certificateData.date || new Date();
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = String(date.getFullYear()).slice(-2);
            const dateStr = `${day}${month}${year}`; // e.g., 101225
            
            const storageKey = `act_seq_${dateStr}`;
            const currentSeqStr = localStorage.getItem(storageKey);
            let currentSeq = currentSeqStr ? parseInt(currentSeqStr, 10) : 0;
            
            // Generate the ID string: INV + Date + Sequence
            const generatedActNumber = `INV${dateStr}${String(currentSeq).padStart(3, '0')}`;
            
            // Increment and save for the next time
            localStorage.setItem(storageKey, (currentSeq + 1).toString());

            setEditableData({
                city: "Алматы",
                actNumber: generatedActNumber,
                date: certificateData.date,
                fromPerson: certificateData.oldResponsibleName,
                fromCompany: certificateData.oldResponsibleCompany,
                toPerson: certificateData.newResponsibleName,
                toCompany: certificateData.newResponsibleCompany,
                equipmentDisplayName: `${certificateData.equipment.equipment_name}`,
                equipmentSerial: certificateData.equipment.equipment_serial_number,
                equipmentInventory: certificateData.equipment.equipment_inv_number,
                equipmentNote: "Оборудование исправно, комплектность полная.",
            });
        }
    }, [isOpen, certificateData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setEditableData(prev => prev ? { ...prev, [name]: value } : null);
    };

    React.useEffect(() => {
        const handleEscKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !isProcessing) onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscKey);
            return () => document.removeEventListener('keydown', handleEscKey);
        }
    }, [isOpen, onClose, isProcessing]);

    const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (modalRef.current && !modalRef.current.contains(event.target as Node) && !isProcessing) {
            onClose();
        }
    };

    // Helper: Clone content and replace inputs with text for export
    const getCleanContentForExport = () => {
        if (!contentRef.current) return null;
        
        const clone = contentRef.current.cloneNode(true) as HTMLElement;
        const inputs = clone.querySelectorAll('input, textarea');
        
        inputs.forEach((input: any) => {
            const span = document.createElement('span');
            span.textContent = input.value || '\u00A0'; 
            
            // Styles for PDF look
            span.style.fontFamily = 'inherit';
            span.style.fontSize = 'inherit';
            span.style.fontWeight = 'bold'; 
            span.style.borderBottom = 'none'; 
            span.style.padding = '0 5px'; 
            span.style.display = 'inline-block'; 
            span.style.verticalAlign = 'baseline';
            span.style.lineHeight = '1.2';
            span.style.minWidth = '30px'; 
            
            input.parentNode?.replaceChild(span, input);
        });

        return clone;
    };

    const handlePrint = () => {
        const cleanContent = getCleanContentForExport();
        if (!cleanContent) return;

        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        document.body.appendChild(iframe);
        
        const doc = iframe.contentWindow?.document;
        if (doc) {
            doc.open();
            doc.write(`
                <html>
                <head>
                    <title>Печать Акта</title>
                    <script src="https://cdn.tailwindcss.com"></script>
                    <style>
                        body { padding: 20px; font-family: 'Times New Roman', serif; }
                        table, th, td { border: 1px solid black; border-collapse: collapse; }
                        th, td { padding: 5px; }
                    </style>
                </head>
                <body>
                    ${cleanContent.innerHTML}
                </body>
                </html>
            `);
            doc.close();
            
            setTimeout(() => {
                iframe.contentWindow?.focus();
                iframe.contentWindow?.print();
                setTimeout(() => document.body.removeChild(iframe), 1000);
            }, 500);
        }
    };

    const handleDownloadWord = () => {
        if (!editableData) return;

        const formattedDate = format(editableData.date, "dd MMMM yyyy", { locale: ru });
        const logoUrl = localStorage.getItem('companyLogo');
        // Use Logo or fallback text
        const logoHtml = logoUrl 
            ? `<div style="text-align: center; margin-bottom: 20px;"><img src="${logoUrl}" width="200" height="auto" alt="Logo" /></div>`
            : `<h2 style="text-align: center; font-size: 24px; color: #333; margin: 0;">Volmax Group</h2>`;

        const wordHtml = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <meta charset='utf-8'>
                <title>Акт приема-передачи</title>
                <style>
                    body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; }
                    table { border-collapse: collapse; width: 100%; margin-top: 15px; }
                    td, th { padding: 8px; vertical-align: top; border: 1px solid black; }
                    .no-border td { border: none; }
                    .header-title { font-size: 16pt; font-weight: bold; text-align: center; margin-bottom: 20px; }
                    .bold { font-weight: bold; }
                    .text-center { text-align: center; }
                    .text-right { text-align: right; }
                    .signature-line { border-bottom: 1px solid black; display: inline-block; width: 150px; margin-right: 10px; }
                </style>
            </head>
            <body>
                ${logoHtml}
                
                <p class="header-title">АКТ ПРИЕМА-ПЕРЕДАЧИ № ${editableData.actNumber}</p>
                
                <table class="no-border" style="width: 100%; margin-bottom: 20px;">
                    <tr>
                        <td style="text-align: left;">г. <b>${editableData.city}</b></td>
                        <td style="text-align: right;"><b>${formattedDate} г.</b></td>
                    </tr>
                </table>

                <p style="text-align: justify; margin-bottom: 15px;">
                    Мы, нижеподписавшиеся: <br/>
                    <b>${editableData.fromPerson}</b>, представляющий <b>${editableData.fromCompany}</b> (далее "Сдающий"), с одной стороны, и <br/>
                    <b>${editableData.toPerson}</b>, представляющий <b>${editableData.toCompany}</b> (далее "Принимающий"), с другой стороны, <br/>
                    составили настоящий акт о том, что Сдающий передал, а Принимающий принял следующее оборудование:
                </p>

                <table>
                    <thead>
                        <tr style="background-color: #f2f2f2;">
                            <th width="5%">№</th>
                            <th width="40%">Наименование</th>
                            <th width="20%">Серийный №</th>
                            <th width="15%">Инв. №</th>
                            <th width="20%">Примечание</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td class="text-center">1</td>
                            <td>${editableData.equipmentDisplayName}</td>
                            <td>${editableData.equipmentSerial}</td>
                            <td>${editableData.equipmentInventory}</td>
                            <td>${editableData.equipmentNote}</td>
                        </tr>
                    </tbody>
                </table>

                <br /><br />

                <table class="no-border">
                    <tr>
                        <td width="50%"><b>Сдал (Передал):</b></td>
                        <td width="50%"><b>Принял (Получил):</b></td>
                    </tr>
                    <tr>
                        <td style="padding-top: 40px;">
                            _____________________ / <b>${editableData.fromPerson}</b><br/>
                            <span style="font-size: 10pt; color: #555;">(Подпись)</span>
                        </td>
                        <td style="padding-top: 40px;">
                            _____________________ / <b>${editableData.toPerson}</b><br/>
                            <span style="font-size: 10pt; color: #555;">(Подпись)</span>
                        </td>
                    </tr>
                </table>
                
                <div style="margin-top: 30px; font-size: 9pt; color: #888; text-align: center;">
                    Документ сформирован в системе ServiceDesk CRM
                </div>
            </body>
            </html>
        `;

        const blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword' });
        const url = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(wordHtml);
        
        const downloadLink = document.createElement("a");
        document.body.appendChild(downloadLink);
        
        const nav = navigator as any;
        if (nav.msSaveOrOpenBlob) {
            nav.msSaveOrOpenBlob(blob, `Act_${editableData?.actNumber}.doc`);
        } else {
            downloadLink.href = url;
            downloadLink.download = `Act_${editableData?.actNumber}.doc`;
            downloadLink.click();
        }
        document.body.removeChild(downloadLink);
    };

    const handleDownloadPdf = async () => {
        if (!contentRef.current) return;
        setIsProcessing(true);
        try {
            const html2canvas = (await import('html2canvas')).default;
            const jsPDF = (await import('jspdf')).default;
            const cleanContent = getCleanContentForExport();
            if (!cleanContent) return;

            document.body.appendChild(cleanContent);
            cleanContent.style.position = 'absolute';
            cleanContent.style.left = '-9999px';
            cleanContent.style.width = '800px'; 
            cleanContent.style.backgroundColor = 'white';
            cleanContent.style.padding = '40px';

            const canvas = await html2canvas(cleanContent, { scale: 2, useCORS: true });
            document.body.removeChild(cleanContent);

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Act_${editableData?.actNumber}.pdf`);
        } catch (error) {
            console.error("PDF Export failed", error);
            alert("Ошибка при создании PDF");
        } finally {
            setIsProcessing(false);
        }
    };

    if (!isOpen || !editableData) return null;

    const formattedDate = format(editableData.date, "dd MMMM yyyy", { locale: ru });
    const editableInputClass = "editable-input";

    return (
        <Portal>
            <div 
                className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-modal-nested p-4 print:hidden animate-fade-in" 
                onClick={handleOverlayClick}
            >
                <div ref={modalRef} className="bg-card-bg dark:bg-dark-card-bg rounded-lg shadow-xl p-6 w-full max-w-4xl max-h-[90vh] flex flex-col certificate-modal animate-scale-in">
                    <div className="flex justify-between items-start pb-4 border-b border-gray-200 dark:border-dark-border">
                        <h2 className="text-xl font-bold text-text-main dark:text-dark-text-main">Акт приема-передачи</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200"><DynamicIcon name="XMarkIcon" className="w-6 h-6" /></button>
                    </div>

                    <div className="my-6 flex-grow overflow-y-auto pr-4 bg-gray-100 dark:bg-slate-900 rounded p-4 flex justify-center">
                        {/* Interactive UI Area */}
                        <div ref={contentRef} className="bg-white text-black p-10 shadow-sm w-full max-w-[210mm] min-h-[297mm]">
                            <header className="flex justify-center items-center mb-8">
                                <CertificateLogo centered />
                            </header>

                            <div className="text-center mb-8">
                                <h1 className="text-2xl font-bold text-black uppercase mb-1">
                                    Акт приема-передачи
                                </h1>
                                <div className="flex justify-center items-center text-xl font-bold">
                                    № <input 
                                        name="actNumber" 
                                        value={editableData.actNumber} 
                                        onChange={handleChange}
                                        className={`${editableInputClass} inline w-32 ml-2 text-center font-bold`}
                                    />
                                </div>
                            </div>
                            
                            <div className="flex justify-between text-black mb-8 text-base">
                                <span>
                                    г. <input name="city" value={editableData.city} onChange={handleChange} className={`${editableInputClass} inline w-32`}/>
                                </span>
                                <span>
                                    <input name="date" value={formattedDate} onChange={handleChange} className={`${editableInputClass} inline w-40 text-right`} /> г.
                                </span>
                            </div>

                            <div className="text-black leading-relaxed mb-6 text-base text-justify">
                                Мы, нижеподписавшиеся: <br/>
                                <div className="mt-2">
                                    <b>Сдал:</b> <input name="fromPerson" value={editableData.fromPerson} onChange={handleChange} className={`${editableInputClass} inline w-64 font-semibold`} />, 
                                    представляющий <input name="fromCompany" value={editableData.fromCompany} onChange={handleChange} className={`${editableInputClass} inline w-64`} />,
                                    с одной стороны, и
                                </div>
                                <div className="mt-2">
                                    <b>Принял:</b> <input name="toPerson" value={editableData.toPerson} onChange={handleChange} className={`${editableInputClass} inline w-64 font-semibold`} />, 
                                    представляющий <input name="toCompany" value={editableData.toCompany} onChange={handleChange} className={`${editableInputClass} inline w-64`} />,
                                    с другой стороны,
                                </div>
                                <div className="mt-4">
                                    составили настоящий акт о том, что первый передал, а второй принял следующее оборудование:
                                </div>
                            </div>

                            <table className="w-full border-collapse border border-gray-400 text-black text-sm mb-8">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="border border-gray-400 p-2 font-semibold text-center w-10">№</th>
                                        <th className="border border-gray-400 p-2 font-semibold text-left">Наименование</th>
                                        <th className="border border-gray-400 p-2 font-semibold text-left">Серийный №</th>
                                        <th className="border border-gray-400 p-2 font-semibold text-left">Инв. №</th>
                                        <th className="border border-gray-400 p-2 font-semibold text-left">Примечание</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="border border-gray-400 p-2 text-center">1</td>
                                        <td className="border border-gray-400 p-2">
                                            <textarea name="equipmentDisplayName" value={editableData.equipmentDisplayName} onChange={handleChange} className={`${editableInputClass} w-full`} rows={2} />
                                        </td>
                                        <td className="border border-gray-400 p-2">
                                            <input name="equipmentSerial" value={editableData.equipmentSerial} onChange={handleChange} className={`${editableInputClass} w-full`} />
                                        </td>
                                        <td className="border border-gray-400 p-2">
                                            <input name="equipmentInventory" value={editableData.equipmentInventory} onChange={handleChange} className={`${editableInputClass} w-full`} />
                                        </td>
                                        <td className="border border-gray-400 p-2">
                                            <input name="equipmentNote" value={editableData.equipmentNote} onChange={handleChange} className={`${editableInputClass} w-full`} />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>

                            <div className="grid grid-cols-2 gap-12 mt-12 text-black">
                                <div>
                                    <p className="font-bold mb-8">Сдал (Передал):</p>
                                    <div className="border-b border-black border-dashed h-8 mb-2"></div>
                                    <div className="text-right">
                                        / <input name="fromPerson" value={editableData.fromPerson} onChange={handleChange} className={`${editableInputClass} w-48 text-right font-bold inline`} />
                                    </div>
                                </div>
                                <div>
                                    <p className="font-bold mb-8">Принял (Получил):</p>
                                    <div className="border-b border-black border-dashed h-8 mb-2"></div>
                                    <div className="text-right">
                                        / <input name="toPerson" value={editableData.toPerson} onChange={handleChange} className={`${editableInputClass} w-48 text-right font-bold inline`} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 flex flex-col sm:flex-row justify-between items-center gap-3 border-t border-gray-200 dark:border-dark-border">
                        <button onClick={onClose} disabled={isProcessing} className="px-4 py-2 text-sm font-medium text-text-main dark:text-dark-text-main bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-md transition-colors w-full sm:w-auto">
                            Закрыть
                        </button>
                        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                            <button onClick={handleDownloadWord} disabled={isProcessing} className="flex items-center justify-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-sm transition-colors w-full sm:w-auto">
                                <DynamicIcon name="DocumentDuplicateIcon" className="w-4 h-4" />
                                <span>Скачать Word</span>
                            </button>
                            <button onClick={handleDownloadPdf} disabled={isProcessing} className="flex items-center justify-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md shadow-sm transition-colors w-full sm:w-auto">
                                {isProcessing ? <DynamicIcon name="CogIcon" className="w-4 h-4 animate-spin" /> : <DynamicIcon name="DocumentDuplicateIcon" className="w-4 h-4" />}
                                <span>{isProcessing ? 'Создание...' : 'Скачать PDF'}</span>
                            </button>
                            <button onClick={handlePrint} disabled={isProcessing} className="flex items-center justify-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-teal-custom hover:bg-teal-hover rounded-md shadow-sm transition-colors w-full sm:w-auto">
                                <DynamicIcon name="RequestsIcon" className="w-4 h-4" />
                                <span>Печать</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Portal>
    );
};

export default TransferCertificateModal;
