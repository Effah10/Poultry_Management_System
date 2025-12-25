import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export interface PDFGenerationOptions {
  element: HTMLElement;
  filename: string;
  title?: string;
  scale?: number;
}

export interface VaccinePDFData {
  vaccines: any[];
  totalVaccines: number;
  lowStockCount: number;
  expiredCount: number;
  nearExpiryCount: number;
  recentlyAddedCount: number;
}

export async function generatePDF({
  element,
  filename,
  title,
  scale = 2
}: PDFGenerationOptions): Promise<void> {
  try {
    // Create a clone of the element to avoid modifying the original
    const clonedElement = element.cloneNode(true) as HTMLElement;
    
    // Add the cloned element to a temporary container
    const tempContainer = document.createElement('div');
    tempContainer.style.position = 'absolute';
    tempContainer.style.left = '-9999px';
    tempContainer.style.top = '-9999px';
    tempContainer.style.width = '210mm';
    tempContainer.style.backgroundColor = '#ffffff';
    tempContainer.style.padding = '20px';
    tempContainer.style.fontFamily = 'Arial, sans-serif';
    
    // Add custom CSS to override problematic color functions
    const style = document.createElement('style');
    style.textContent = `
      * {
        color: #000000 !important;
        background-color: #ffffff !important;
      }
      .bg-gray-800 { background-color: #1f2937 !important; }
      .bg-teal-600 { background-color: #0d9488 !important; }
      .bg-blue-100 { background-color: #dbeafe !important; }
      .bg-green-100 { background-color: #dcfce7 !important; }
      .bg-purple-100 { background-color: #f3e8ff !important; }
      .bg-red-100 { background-color: #fee2e2 !important; }
      .bg-orange-100 { background-color: #fed7aa !important; }
      .bg-yellow-100 { background-color: #fef3c7 !important; }
      .text-white { color: #ffffff !important; }
      .text-gray-900 { color: #111827 !important; }
      .text-gray-600 { color: #4b5563 !important; }
      .text-gray-500 { color: #6b7280 !important; }
      .text-teal-600 { color: #0d9488 !important; }
      .text-red-600 { color: #dc2626 !important; }
      .text-orange-600 { color: #ea580c !important; }
      .text-green-600 { color: #16a34a !important; }
      .border-gray-200 { border-color: #e5e7eb !important; }
      .border-gray-300 { border-color: #d1d5db !important; }
      .shadow-sm { box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05) !important; }
      .rounded-lg { border-radius: 0.5rem !important; }
      .rounded-md { border-radius: 0.375rem !important; }
      .p-4 { padding: 1rem !important; }
      .px-6 { padding-left: 1.5rem !important; padding-right: 1.5rem !important; }
      .py-4 { padding-top: 1rem !important; padding-bottom: 1rem !important; }
      .py-3 { padding-top: 0.75rem !important; padding-bottom: 0.75rem !important; }
      .px-6 { padding-left: 1.5rem !important; padding-right: 1.5rem !important; }
      .text-sm { font-size: 0.875rem !important; }
      .text-xs { font-size: 0.75rem !important; }
      .font-medium { font-weight: 500 !important; }
      .font-semibold { font-weight: 600 !important; }
      .font-bold { font-weight: 700 !important; }
      .text-2xl { font-size: 1.5rem !important; }
      .text-xl { font-size: 1.25rem !important; }
      .text-lg { font-size: 1.125rem !important; }
      .grid { display: grid !important; }
      .grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)) !important; }
      .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
      .grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
      .gap-4 { gap: 1rem !important; }
      .flex { display: flex !important; }
      .items-center { align-items: center !important; }
      .justify-between { justify-content: space-between !important; }
      .justify-center { justify-content: center !important; }
      .space-x-3 > * + * { margin-left: 0.75rem !important; }
      .space-y-4 > * + * { margin-top: 1rem !important; }
      .w-12 { width: 3rem !important; }
      .h-12 { height: 3rem !important; }
      .w-6 { width: 1.5rem !important; }
      .h-6 { height: 1.5rem !important; }
      .w-4 { width: 1rem !important; }
      .h-4 { height: 1rem !important; }
      .rounded-full { border-radius: 9999px !important; }
      .border { border-width: 1px !important; }
      .table { display: table !important; }
      .table-auto { table-layout: auto !important; }
      .min-w-full { min-width: 100% !important; }
      .divide-y > * + * { border-top-width: 1px !important; }
      .divide-gray-200 > * + * { border-color: #e5e7eb !important; }
      .whitespace-nowrap { white-space: nowrap !important; }
      .text-left { text-align: left !important; }
      .uppercase { text-transform: uppercase !important; }
      .tracking-wider { letter-spacing: 0.05em !important; }
      .hover\\:bg-gray-50:hover { background-color: #f9fafb !important; }
    `;
    
    tempContainer.appendChild(style);
    tempContainer.appendChild(clonedElement);
    document.body.appendChild(tempContainer);
    
    // Generate canvas with safe options
    const canvas = await html2canvas(tempContainer, {
      scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      ignoreElements: (element) => {
        // Skip dropdowns and other interactive elements
        return element.classList?.contains('export-dropdown') || 
               element.classList?.contains('dropdown') ||
               element.tagName === 'BUTTON' ||
               false;
      },
      onclone: (clonedDoc) => {
        // Additional CSS overrides for the cloned document
        const additionalStyle = clonedDoc.createElement('style');
        additionalStyle.textContent = `
          * {
            color: #000000 !important;
            background-color: #ffffff !important;
          }
          .bg-gray-800 { background-color: #1f2937 !important; }
          .bg-teal-600 { background-color: #0d9488 !important; }
          .text-white { color: #ffffff !important; }
          .text-gray-900 { color: #111827 !important; }
          .text-gray-600 { color: #4b5563 !important; }
          .text-red-600 { color: #dc2626 !important; }
          .text-orange-600 { color: #ea580c !important; }
          .text-green-600 { color: #16a34a !important; }
          .border-gray-200 { border-color: #e5e7eb !important; }
        `;
        clonedDoc.head.appendChild(additionalStyle);
      }
    });
    
    // Generate PDF
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    const imgWidth = 210;
    const pageHeight = 295;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    
    let position = 0;
    
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
    
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    
    // Clean up
    document.body.removeChild(tempContainer);
    
    // Download PDF
    pdf.save(filename);
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}

// Enhanced PDF generation specifically for vaccines
export async function generateVaccinesPDF(data: VaccinePDFData): Promise<void> {
  try {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Colors
    const primaryColor = [13, 148, 136]; // teal-600
    const darkColor = [31, 41, 55]; // gray-800
    const lightGray = [243, 244, 246]; // gray-100
    const borderColor = [229, 231, 235]; // gray-200
    
    let yPosition = 20;
    
    // Header
    pdf.setFillColor(...primaryColor);
    pdf.rect(0, 0, pageWidth, 15, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Vaccines Inventory Report', 20, 12);
    
    // Date
    pdf.setTextColor(100, 100, 100);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth - 20, 12, { align: 'right' });
    
    yPosition = 30;
    
    // Summary Statistics
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Summary Statistics', 20, yPosition);
    
    yPosition += 10;
    
    // Stats grid
    const stats = [
      { label: 'Total Vaccines', value: data.totalVaccines, color: [13, 148, 136] },
      { label: 'Low Stock Alerts', value: data.lowStockCount, color: [220, 38, 38] },
      { label: 'Expired / Near Expiry', value: data.expiredCount + data.nearExpiryCount, color: [234, 88, 12] },
      { label: 'Recently Added', value: data.recentlyAddedCount, color: [22, 163, 74] }
    ];
    
    const boxWidth = (pageWidth - 60) / 4;
    const boxHeight = 25;
    
    stats.forEach((stat, index) => {
      const x = 20 + (index * (boxWidth + 10));
      
      // Box background
      pdf.setFillColor(...lightGray);
      pdf.rect(x, yPosition, boxWidth, boxHeight, 'F');
      
      // Border
      pdf.setDrawColor(...borderColor);
      pdf.rect(x, yPosition, boxWidth, boxHeight);
      
      // Value
      pdf.setTextColor(...stat.color);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(stat.value.toString(), x + 5, yPosition + 8);
      
      // Label
      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.text(stat.label, x + 5, yPosition + 15);
    });
    
    yPosition += 40;
    
    // Vaccines Table
    if (data.vaccines.length > 0) {
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Vaccines Inventory', 20, yPosition);
      
      yPosition += 10;
      
      // Table headers
      const headers = ['Name', 'Type', 'Quantity', 'Expiry Date', 'Supplier', 'Batch'];
      const colWidths = [40, 25, 20, 30, 35, 30];
      const startX = 20;
      
      // Header background
      pdf.setFillColor(...darkColor);
      pdf.rect(startX, yPosition - 5, pageWidth - 40, 8, 'F');
      
      // Header text
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      
      let currentX = startX;
      headers.forEach((header, index) => {
        pdf.text(header, currentX + 2, yPosition);
        currentX += colWidths[index];
      });
      
      yPosition += 10;
      
      // Table rows
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(7);
      pdf.setFont('helvetica', 'normal');
      
      data.vaccines.forEach((vaccine, index) => {
        if (yPosition > pageHeight - 20) {
          pdf.addPage();
          yPosition = 20;
        }
        
        // Row background (alternating)
        if (index % 2 === 0) {
          pdf.setFillColor(249, 250, 251);
          pdf.rect(startX, yPosition - 3, pageWidth - 40, 6, 'F');
        }
        
        // Row border
        pdf.setDrawColor(...borderColor);
        pdf.rect(startX, yPosition - 3, pageWidth - 40, 6);
        
        const rowData = [
          vaccine.name,
          vaccine.type,
          vaccine.quantity.toString(),
          new Date(vaccine.expiryDate).toLocaleDateString(),
          vaccine.supplier,
          vaccine.batchNumber || 'N/A'
        ];
        
        currentX = startX;
        rowData.forEach((cell, cellIndex) => {
          // Truncate long text
          const maxLength = Math.floor(colWidths[cellIndex] / 1.5);
          const displayText = cell.length > maxLength ? cell.substring(0, maxLength) + '...' : cell;
          
          pdf.text(displayText, currentX + 2, yPosition);
          currentX += colWidths[cellIndex];
        });
        
        yPosition += 8;
      });
    }
    
    // Footer
    const totalPages = pdf.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Page ${i} of ${totalPages}`, pageWidth - 20, pageHeight - 10, { align: 'right' });
    }
    
    // Save PDF
    const filename = `vaccines-inventory-report-${new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(filename);
    
  } catch (error) {
    console.error('Error generating vaccines PDF:', error);
    throw error;
  }
}
