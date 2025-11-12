'use server';
/**
 * @fileOverview Extracts attendance data from a document image, identifying sign-in and sign-out tables.
 *
 * - extractAttendanceData - Extracts attendance data from an image.
 * - ExtractAttendanceDataInput - The input type for extractAttendanceData.
 * - ExtractAttendanceDataOutput - The return type for extractAttendanceData.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractAttendanceDataInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of the attendance document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
});
export type ExtractAttendanceDataInput = z.infer<typeof ExtractAttendanceDataInputSchema>;

const ExtractAttendanceDataOutputSchema = z.object({
  signInData: z.array(z.record(z.string(), z.string())).describe('Extracted sign-in data as an array of records.'),
  signOutData: z.array(z.record(z.string(), z.string())).describe('Extracted sign-out data as an array of records.'),
});
export type ExtractAttendanceDataOutput = z.infer<typeof ExtractAttendanceDataOutputSchema>;

export async function extractAttendanceData(input: ExtractAttendanceDataInput): Promise<ExtractAttendanceDataOutput> {
  return extractAttendanceDataFlow(input);
}

const extractAttendanceDataPrompt = ai.definePrompt({
  name: 'extractAttendanceDataPrompt',
  input: {schema: ExtractAttendanceDataInputSchema},
  output: {schema: ExtractAttendanceDataOutputSchema},
  prompt: `You are an expert in extracting data from attendance documents.

You will be provided with an image of an attendance document. Your task is to identify and extract the sign-in and sign-out data from the document. The document may contain two separate tables for sign-in and sign-out, or the tables might be split across half-pages.

Pay close attention to the column structure of each table. The columns may contain names, timestamps or any other relevant information.

Return the extracted data as two arrays of records, one for sign-in data and one for sign-out data. Each record should represent a row in the table, with the keys being the column headers and values the content of the column.

Image: {{media url=photoDataUri}}
`,
});

const extractAttendanceDataFlow = ai.defineFlow(
  {
    name: 'extractAttendanceDataFlow',
    inputSchema: ExtractAttendanceDataInputSchema,
    outputSchema: ExtractAttendanceDataOutputSchema,
  },
  async input => {
    const {output} = await extractAttendanceDataPrompt(input);
    return output!;
  }
);
