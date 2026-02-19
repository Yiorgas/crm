/**
 * Escapes a value for CSV format. If the value contains a comma, double quote, or newline,
 * it will be enclosed in double quotes. Existing double quotes will be escaped by doubling them.
 * @param value The value to escape.
 * @returns The escaped string.
 */
function escapeCsvValue(value: any): string {
    if (value === null || value === undefined) {
        return '';
    }
    const str = String(value);
    if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

/**
 * Converts an array of objects to a CSV string and initiates a download.
 * @param data The array of objects to export.
 * @param headers An object mapping object keys to user-friendly header names.
 * @param filename The desired name of the downloaded file (without extension).
 */
export function exportToCsv<T extends Record<string, any>>(
    data: T[],
    headers: Record<keyof T, string>,
    filename: string
): void {
    if (!data || data.length === 0) {
        console.error("No data to export.");
        return;
    }

    const dataKeys = Object.keys(headers) as (keyof T)[];
    
    // Create header row
    const headerRow = dataKeys.map(key => headers[key]).join(',');

    // Create data rows
    const dataRows = data.map(row => {
        return dataKeys.map(key => escapeCsvValue(row[key])).join(',');
    });

    // Combine header and data
    const csvContent = [headerRow, ...dataRows].join('\n');

    // Create a Blob and initiate download
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' }); // \uFEFF for BOM to support UTF-8 in Excel

    const link = document.createElement('a');
    if (link.download !== undefined) { // Check for download attribute support
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${filename}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}
