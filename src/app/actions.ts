'use server';

import { extractAttendanceData } from '@/ai/flows/extract-attendance-data-from-document';
import type { ExtractedData } from '@/lib/types';

export async function scanTimesheet(
  formData: FormData
): Promise<{ data: ExtractedData | null; error: string | null }> {
  const file = formData.get('file') as File | null;

  if (!file || file.size === 0) {
    return { data: null, error: 'Please select a valid image file.' };
  }
  
  // Check for valid image types
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
    return { data: null, error: 'Invalid file type. Please upload a JPG, PNG, WEBP, or GIF image.' };
  }

  try {
    const fileBuffer = await file.arrayBuffer();
    const base64String = Buffer.from(fileBuffer).toString('base64');
    const mimeType = file.type;
    const dataUri = `data:${mimeType};base64,${base64String}`;

    const result = await extractAttendanceData({ photoDataUri: dataUri });
    
    if (!result || (result.signInData.length === 0 && result.signOutData.length === 0)) {
        return { data: null, error: 'Could not extract any data from the document. The document might be empty or in an unsupported format. Please try another image.' };
    }

    return { data: result, error: null };
  } catch (e) {
    console.error(e);
    return { data: null, error: 'An unexpected error occurred. This could be due to a network issue or a problem with the document analysis service. Please try again later.' };
  }
}
