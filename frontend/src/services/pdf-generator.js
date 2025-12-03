import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Generates and saves a PDF from a specified HTML element.
 * * This function is critical because it handles the third-party library calls.
 * @param {string} elementId - The ID of the HTML element to capture (must match the ID on DTRReportTemplate).
 * @param {string} fileName - The desired name for the downloaded PDF file.
 */
export async function generatePdfFromElement(elementId, fileName) {
    // 1. Get the HTML element by its ID
    const input = document.getElementById(elementId);

    if (!input) {
        console.error(`Element with ID '${elementId}' not found for PDF generation. Ensure the DTRReportTemplate is rendered with this ID.`);
        // Note: Using a custom modal/notification instead of alert is recommended in React
        alert("Error: Report content element not found. Cannot generate PDF.");
        return;
    }

    try {
        // 2. Use html2canvas to capture the HTML element
        // Scaling to 2 or 3 improves image quality in the final PDF
        const canvas = await html2canvas(input, { 
            scale: 2,
            useCORS: true, // Important for images/external assets if you were using them
        });
        
        const imgData = canvas.toDataURL('image/png');

        // 3. Initialize jsPDF (A4 size)
        const pdf = new jsPDF('p', 'mm', 'a4'); 
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        // Calculate image height while maintaining aspect ratio
        const imgHeight = (canvas.height * pdfWidth) / canvas.width;
        
        // 4. Add the captured image to the PDF
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeight);
        
        // 5. Save the PDF file
        pdf.save(fileName);
        
        console.log(`PDF successfully generated: ${fileName}`);

    } catch (error) {
        console.error("Error during PDF generation:", error);
        alert("An unexpected error occurred during PDF generation.");
    }
}