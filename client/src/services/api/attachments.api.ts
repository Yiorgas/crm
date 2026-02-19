
import { apiFetch, API_BASE_URL } from './client';
import { RequestAttachment } from '../../types';

export const addAttachmentToRequest = async (requestId: string, file: File): Promise<RequestAttachment> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('requestId', requestId);


    const response = await fetch(`${API_BASE_URL}/attachments/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData
    });

    if (!response.ok) {
        throw new Error('Upload failed');
    }

    const attachment = await response.json();

    // Normalize URL for frontend display if needed
    const serverRoot = API_BASE_URL.replace('/api', '');
    return {
        ...attachment,
        attachment_url: `${serverRoot}${attachment.attachment_url}`
    };
};

export const deleteAttachment = async (attachmentId: string): Promise<{ success: true }> => {
    await apiFetch(`/attachments/${attachmentId}`, {
        method: 'DELETE'
    });
    return { success: true };
};
