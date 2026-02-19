
import { format } from 'date-fns';
import { ReportConfig } from '../types';
import * as React from 'react';
import * as ReactDOMClient from 'react-dom/client';
import PdfLogoRenderer from '../components/PdfLogoRenderer';
import { robotoFont } from '../assets/Roboto-Regular-font';

// Helper to convert ArrayBuffer to Base64 string
function arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}

// Helper function to load Cyrillic font (Roboto) into jsPDF instance
export async function loadCyrillicFont(doc: any): Promise<void> {
    let fontBase64 = robotoFont;

    // If local string is empty (development mode), try fetching from CDN
    if (!fontBase64 || fontBase64.length < 100) {
        try {
            // Using a reliable CDN for Roboto-Regular that supports CORS
            const response = await fetch("https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.1.66/fonts/Roboto/Roboto-Regular.ttf");
            if (response.ok) {
                const buffer = await response.arrayBuffer();
                fontBase64 = arrayBufferToBase64(buffer);
            }
        } catch (fontError) {
            console.warn('Could not load remote font. Cyrillic characters may not render correctly.', fontError);
        }
    }

    if (fontBase64 && fontBase64.length > 100) {
        doc.addFileToVFS('Roboto-Regular.ttf', fontBase64);
        doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
        doc.setFont('Roboto');
    } else {
        console.warn('Custom font not loaded. PDF may not display Cyrillic characters correctly.');
    }
}

// Helper function to format filters for display in the PDF
function formatFiltersForPdf(config: ReportConfig): string {
    const { filters } = config;
    const formatted: string[] = [];

    const sourceMap: Record<string, string> = {
        requests: 'Заявки',
        equipment: 'Оборудование',
        consumables: 'Расходники',
    };
    formatted.push(`Источник: ${sourceMap[config.source] || config.source}`);

    for (const key in filters) {
        const value = filters[key];
        if (value && value !== 'Все' && !key.endsWith('From') && !key.endsWith('To')) {
             formatted.push(`${key}: ${value}`);
        }
        if (key.endsWith('From') && value) {
            const baseName = key.replace('From', '');
            const toValue = filters[`${baseName}To`];
            const period = toValue 
                ? `${format(new Date(value), 'dd.MM.yyyy')} - ${format(new Date(toValue), 'dd.MM.yyyy')}`
                : `с ${format(new Date(value), 'dd.MM.yyyy')}`;
            
            const nameMap: Record<string, string> = {
                'creationDate': 'Период создания',
                'addedDate': 'Период добавления',
                'lastUpdateDate': 'Период обновления'
            }
            formatted.push(`${nameMap[baseName] || baseName}: ${period}`);
        }
    }
    return 'Фильтры: ' + (formatted.length > 1 ? formatted.slice(1).join('; ') : 'не применялись');
}

// Helper to get logo as a base64 image via dynamic import of html2canvas
async function getLogoImageData(): Promise<string> {
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    document.body.appendChild(container);
    
    const root = ReactDOMClient.createRoot(container);
    
    return new Promise((resolve) => {
        const element = React.createElement(PdfLogoRenderer);
        root.render(element);

        // A small timeout allows React to render before we take the snapshot.
        setTimeout(async () => {
            if (container.firstChild) {
                try {
                    // Dynamically import html2canvas only when needed
                    const html2canvas = (await import('html2canvas')).default;
                    const canvas = await html2canvas(container.firstChild as HTMLElement, {
                        backgroundColor: null, // Make background transparent
                    });
                    const imageData = canvas.toDataURL('image/png');
                    resolve(imageData);
                } catch (e) {
                    console.error("Error generating logo image:", e);
                    resolve('');
                } finally {
                    root.unmount();
                    document.body.removeChild(container);
                }
            } else {
                root.unmount();
                document.body.removeChild(container);
                resolve('');
            }
        }, 100);
    });
}

export async function exportToPdf(
    data: any[],
    headers: Record<string, string>,
    config: ReportConfig,
    filename: string,
    title: string
): Promise<void> {
    try {
        // Dynamically import heavy libraries
        const jsPDF = (await import('jspdf')).default;
        const autoTable = (await import('jspdf-autotable')).default;

        // Initialize jsPDF in landscape mode
        const doc = new jsPDF({ orientation: 'landscape' });
        
        // Load font using shared helper
        await loadCyrillicFont(doc);

        const pageHeight = doc.internal.pageSize.getHeight();
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 15;
        let cursorY = margin;

        // 2. Add Header
        const logoData = await getLogoImageData();
        if (logoData) {
            doc.addImage(logoData, 'PNG', margin, cursorY, 50, 15);
        }
        
        doc.setFontSize(10);
        doc.setTextColor(150);
        const dateStr = `Дата: ${format(new Date(), 'dd.MM.yyyy HH:mm')}`;
        doc.text(dateStr, pageWidth - margin, cursorY + 5, { align: 'right' });
        cursorY += 20;

        // 3. Add Title and Filters
        doc.setFontSize(18);
        doc.setTextColor(40);
        doc.text(title, margin, cursorY);
        cursorY += 8;

        doc.setFontSize(9);
        doc.setTextColor(100);
        const filterText = formatFiltersForPdf(config);
        doc.text(filterText, margin, cursorY, { maxWidth: pageWidth - margin * 2 });
        cursorY += 10;
        
        // 4. Prepare Table Data
        const head = [Object.values(headers)];
        const body = data.map(row => Object.keys(headers).map(key => {
            const value = row[key];
            return value === null || value === undefined ? '' : String(value);
        }));

        // 5. Generate Table
        autoTable(doc, {
            head: head,
            body: body,
            startY: cursorY,
            theme: 'grid',
            styles: {
                // Ensure the font is applied to the table as well
                font: 'Roboto',
                fontSize: 9,
                textColor: 50,
            },
            headStyles: {
                fillColor: [22, 160, 133], // Teal color
                textColor: 255,
                fontStyle: 'bold',
            },
            alternateRowStyles: {
                fillColor: [245, 245, 245],
            },
            margin: { left: margin, right: margin },
        });

        // 6. Add Footer with Page Numbers
        const pageCount = (doc as any).internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(150);
            doc.text(`Страница ${i} из ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
        }

        // 7. Save the PDF
        doc.save(`${filename}.pdf`);
    } catch (e) {
        console.error("Failed to export PDF:", e);
        // Throw a user-friendly error
        throw new Error("Не удалось экспортировать в PDF. Проверьте консоль для деталей.");
    }
}
