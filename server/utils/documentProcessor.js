const fs = require('fs');
const path = require('path');

let PDFDocument;
try {
  PDFDocument = require('pdfkit');
} catch (error) {
  console.warn('PDFKit not installed. PDF generation will be disabled.');
  console.warn('To enable PDF generation, install: npm install pdfkit');
}

class DocumentProcessor {
  constructor() {
    this.isPDFAvailable = !!PDFDocument;
    console.log('DocumentProcessor: Initialized document processor');
    if (!this.isPDFAvailable) {
      console.log('DocumentProcessor: PDF generation disabled - PDFKit not available');
    }
  }

  async createTranslatedDocument(translatedContent, originalFilePath, outputFormat = 'txt') {
    try {
      console.log(`DocumentProcessor: Creating translated document in ${outputFormat} format`);

      const originalFileName = path.basename(originalFilePath, path.extname(originalFilePath));
      const timestamp = Date.now();
      const outputFileName = `${originalFileName}_translated_${timestamp}.${outputFormat}`;
      const outputPath = path.join(path.dirname(originalFilePath), outputFileName);

      if (outputFormat === 'pdf') {
        if (!this.isPDFAvailable) {
          console.log('DocumentProcessor: PDF generation not available, falling back to text format');
          outputFormat = 'txt';
          const textFileName = `${originalFileName}_translated_${timestamp}.txt`;
          const textOutputPath = path.join(path.dirname(originalFilePath), textFileName);
          await this.createTranslatedText(translatedContent, textOutputPath);
          return {
            filePath: textOutputPath,
            fileName: textFileName,
            format: 'txt'
          };
        }
        await this.createTranslatedPDF(translatedContent, outputPath);
      } else {
        await this.createTranslatedText(translatedContent, outputPath);
      }

      console.log(`DocumentProcessor: Successfully created translated document at ${outputPath}`);
      return {
        filePath: outputPath,
        fileName: outputFileName,
        format: outputFormat
      };
    } catch (error) {
      console.error('DocumentProcessor: Error creating translated document:', error);
      throw new Error(`Failed to create translated document: ${error.message}`);
    }
  }

  async createTranslatedText(translatedContent, outputPath) {
    try {
      let textContent = '';
      
      // Add header
      textContent += `Translated Document\n`;
      textContent += `Source Language: ${translatedContent.sourceLanguage}\n`;
      textContent += `Target Language: ${translatedContent.targetLanguage}\n`;
      textContent += `Translation Date: ${new Date().toLocaleString()}\n`;
      textContent += `${'='.repeat(50)}\n\n`;

      // Add translated texts
      if (translatedContent.translatedTexts && translatedContent.translatedTexts.length > 0) {
        translatedContent.translatedTexts.forEach((text, index) => {
          if (text && text.trim()) {
            textContent += `${text}\n\n`;
          }
        });
      }

      // Write to file
      fs.writeFileSync(outputPath, textContent, 'utf8');
      console.log(`DocumentProcessor: Successfully created text file at ${outputPath}`);
    } catch (error) {
      console.error('DocumentProcessor: Error creating text file:', error);
      throw error;
    }
  }

  async createTranslatedPDF(translatedContent, outputPath) {
    if (!this.isPDFAvailable) {
      throw new Error('PDF generation is not available. PDFKit package is not installed.');
    }

    try {
      const doc = new PDFDocument();
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Add header
      doc.fontSize(16).text('Translated Document', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Source Language: ${translatedContent.sourceLanguage}`);
      doc.text(`Target Language: ${translatedContent.targetLanguage}`);
      doc.text(`Translation Date: ${new Date().toLocaleString()}`);
      doc.moveDown();

      // Add translated content
      if (translatedContent.translatedTexts && translatedContent.translatedTexts.length > 0) {
        translatedContent.translatedTexts.forEach((text, index) => {
          if (text && text.trim()) {
            doc.text(text, { align: 'left' });
            doc.moveDown(0.5);
          }
        });
      }

      doc.end();

      // Wait for the PDF to be written
      await new Promise((resolve, reject) => {
        stream.on('finish', resolve);
        stream.on('error', reject);
      });

      console.log(`DocumentProcessor: Successfully created PDF file at ${outputPath}`);
    } catch (error) {
      console.error('DocumentProcessor: Error creating PDF file:', error);
      throw error;
    }
  }

  validateFileType(filePath) {
    const supportedExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.tiff', '.tif', '.bmp'];
    const fileExtension = path.extname(filePath).toLowerCase();
    
    if (!supportedExtensions.includes(fileExtension)) {
      throw new Error(`Unsupported file type: ${fileExtension}. Supported types: ${supportedExtensions.join(', ')}`);
    }

    return true;
  }

  validateFileSize(filePath, maxSizeMB = 10) {
    const stats = fs.statSync(filePath);
    const fileSizeMB = stats.size / (1024 * 1024);
    
    if (fileSizeMB > maxSizeMB) {
      throw new Error(`File size (${fileSizeMB.toFixed(2)}MB) exceeds maximum allowed size (${maxSizeMB}MB)`);
    }

    return true;
  }
}

module.exports = new DocumentProcessor();