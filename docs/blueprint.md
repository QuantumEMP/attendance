# **App Name**: TimeSheet Scanner

## Core Features:

- Document Upload: Allow users to upload an image the attendance documents for processing.
- Layout Extraction: Automatically detect table layout and extract columns in the document by reasoning with the a layout parsing tool. The app recognizes distinct 'sign-in' and 'sign-out' tables within the same document, accommodating half-page splits and column-based name/time data structures.
- Data Transformation: Transform the extracted attendance data into a format suitable for Google Sheets.
- Google Sheets Integration: Securely push the formatted attendance data to a specified Google Sheet.

## Style Guidelines:

- Primary color: Deep purple (#6750A4) for a professional yet modern feel.
- Background color: Light lavender (#E8DEF8) for a clean, unobtrusive backdrop.
- Accent color: Soft teal (#49A897) to draw attention to key actions, like uploading documents or starting the scan.
- Body and headline font: 'Inter', a grotesque-style sans-serif, which gives a modern and neutral appearance.
- Use a set of crisp, minimalist icons from a library like 'Phosphor Icons' to maintain a clean and efficient aesthetic.
- The layout should prioritize simplicity, using a clear grid system to present the upload area and processing status.
- Subtle animations can provide feedback during file uploads and data processing.