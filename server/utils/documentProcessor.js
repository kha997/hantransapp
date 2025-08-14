const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

// Import DOCX library for Word document generation
let docx;
try {
  docx = require('docx');
  console.log('DocumentProcessor: DOCX library loaded successfully');
} catch (error) {
  console.error('DocumentProcessor: DOCX library not found. Run "npm install docx" to enable Word document generation');
}

class DocumentProcessor {
  constructor() {
    console.log('DocumentProcessor: Initializing document processor');
  }

  validateFileType(filePath) {
    const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.tiff', '.tif', '.bmp'];
    const fileExtension = path.extname(filePath).toLowerCase();

    if (!allowedExtensions.includes(fileExtension)) {
      throw new Error(`Unsupported file type: ${fileExtension}. Allowed types: ${allowedExtensions.join(', ')}`);
    }

    console.log(`DocumentProcessor: File type ${fileExtension} is valid`);
    return true;
  }

  validateFileSize(filePath, maxSizeInMB = 10) {
    const stats = fs.statSync(filePath);
    const fileSizeInMB = stats.size / (1024 * 1024);

    if (fileSizeInMB > maxSizeInMB) {
      throw new Error(`File size ${fileSizeInMB.toFixed(2)}MB exceeds maximum allowed size of ${maxSizeInMB}MB`);
    }

    console.log(`DocumentProcessor: File size ${fileSizeInMB.toFixed(2)}MB is valid`);
    return true;
  }

  async createTranslatedDocument(translatedContent, originalFilePath, format = 'docx') {
    try {
      console.log(`DocumentProcessor: Creating translated document in ${format} format`);

      const originalFileName = path.basename(originalFilePath, path.extname(originalFilePath));
      const timestamp = Date.now();
      const outputFileName = `${originalFileName}_translated_${timestamp}.${format}`;
      const outputPath = path.join(path.dirname(originalFilePath), outputFileName);

      if (format === 'docx') {
        await this.createDOCXWithLayout(translatedContent, outputPath);
      } else if (format === 'pdf') {
        await this.createPDFWithExactLayout(translatedContent, outputPath);
      } else {
        await this.createTextDocument(translatedContent, outputPath);
      }

      console.log(`DocumentProcessor: Successfully created translated document: ${outputPath}`);

      return {
        filePath: outputPath,
        fileName: outputFileName,
        format: format
      };
    } catch (error) {
      console.error('DocumentProcessor: Error creating translated document:', error);
      throw new Error(`Failed to create translated document: ${error.message}`);
    }
  }

  async createDOCXWithLayout(translatedContent, outputPath) {
    try {
      console.log('DocumentProcessor: Creating DOCX with preserved layout');

      if (!docx) {
        throw new Error('DOCX library not available. Please install with: npm install docx');
      }

      const { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, WidthType } = docx;

      // Create document sections
      const children = [];

      // Process content based on structure - PRIORITIZE TABLES
      if (translatedContent.originalContent) {
        await this.addContentToDOCXWithContentBasedDeduplication(children, translatedContent.originalContent, docx);
      } else {
        // Fallback: add translated texts sequentially
        this.addTranslatedTextsToDOCX(children, translatedContent, docx);
      }

      // Create the document
      const doc = new Document({
        sections: [{
          properties: {},
          children: children
        }]
      });

      // Generate and save the document
      const buffer = await Packer.toBuffer(doc);
      fs.writeFileSync(outputPath, buffer);

      console.log('DocumentProcessor: DOCX creation completed');
    } catch (error) {
      console.error('DocumentProcessor: Error creating DOCX:', error);
      throw error;
    }
  }

  async addContentToDOCXWithContentBasedDeduplication(children, originalContent, docx) {
    console.log('DocumentProcessor: Adding content to DOCX with CONTENT-BASED deduplication');

    const { Paragraph, Table, TableRow, TableCell, TextRun, WidthType } = docx;

    // Step 1: Extract all table cell content for deduplication
    const tableCellContents = this.extractAllTableCellContents(originalContent.tables);
    console.log(`DocumentProcessor: Found ${tableCellContents.length} table cell contents for deduplication`);

    // Step 2: Process tables first (they have priority)
    if (originalContent.tables && originalContent.tables.length > 0) {
      console.log(`DocumentProcessor: Processing ${originalContent.tables.length} tables with structure preservation`);

      originalContent.tables.forEach((table, tableIndex) => {
        console.log(`DocumentProcessor: Creating table ${tableIndex + 1} with ${table.rowCount}x${table.columnCount} structure`);

        // Create table with exact structure preservation
        const docxTable = this.createStructuredTable(table, docx);
        children.push(docxTable);

        // Add spacing after table
        children.push(new Paragraph({
          children: [new TextRun({ text: '' })]
        }));

        console.log(`DocumentProcessor: Added structured table ${tableIndex + 1}`);
      });
    }

    // Step 3: Process paragraphs that are NOT part of tables (content-based filtering)
    if (originalContent.paragraphs && originalContent.paragraphs.length > 0) {
      console.log(`DocumentProcessor: Processing ${originalContent.paragraphs.length} paragraphs (excluding table content by content matching)`);

      const nonTableParagraphs = this.filterParagraphsByContent(originalContent.paragraphs, tableCellContents);
      console.log(`DocumentProcessor: Found ${nonTableParagraphs.length} paragraphs outside of tables after content-based filtering`);

      nonTableParagraphs.forEach((paragraph, index) => {
        if (paragraph.content && paragraph.content.trim()) {
          children.push(new Paragraph({
            children: [
              new TextRun({
                text: paragraph.content,
                size: 22 // 11pt font
              })
            ]
          }));

          console.log(`DocumentProcessor: Added non-table paragraph ${index + 1}: "${paragraph.content.substring(0, 50)}..."`);
        }
      });
    }

    // Step 4: Fallback to lines if no structured content
    if ((!originalContent.tables || originalContent.tables.length === 0) &&
        (!originalContent.paragraphs || originalContent.paragraphs.length === 0)) {

      console.log('DocumentProcessor: No structured content found, processing lines as fallback');

      originalContent.pages?.forEach((page, pageIndex) => {
        if (page.lines && page.lines.length > 0) {
          console.log(`DocumentProcessor: Processing ${page.lines.length} lines from page ${page.pageNumber}`);

          // Filter lines by content as well
          const nonTableLines = this.filterLinesByContent(page.lines, tableCellContents);
          console.log(`DocumentProcessor: Found ${nonTableLines.length} lines outside of tables after content filtering`);

          nonTableLines.forEach((line, lineIndex) => {
            if (line.content && line.content.trim()) {
              children.push(new Paragraph({
                children: [
                  new TextRun({
                    text: line.content,
                    size: 22 // 11pt font
                  })
                ]
              }));

              console.log(`DocumentProcessor: Added non-table line ${lineIndex + 1}: "${line.content.substring(0, 50)}..."`);
            }
          });
        }
      });
    }

    console.log(`DocumentProcessor: Added ${children.length} elements to DOCX with content-based deduplication`);
  }

  extractAllTableCellContents(tables) {
    const cellContents = new Set();

    if (!tables) return cellContents;

    tables.forEach((table, tableIndex) => {
      if (table.cells) {
        table.cells.forEach((cell, cellIndex) => {
          if (cell.content && cell.content.trim()) {
            // Normalize content for comparison
            const normalizedContent = this.normalizeContentForComparison(cell.content);
            cellContents.add(normalizedContent);
            
            console.log(`DocumentProcessor: Added table ${tableIndex + 1} cell ${cellIndex + 1} content to deduplication set: "${cell.content.substring(0, 30)}..."`);
          }
        });
      }
    });

    console.log(`DocumentProcessor: Extracted ${cellContents.size} unique table cell contents for deduplication`);
    return cellContents;
  }

  normalizeContentForComparison(content) {
    if (!content) return '';
    
    // Normalize content by:
    // 1. Trimming whitespace
    // 2. Converting to lowercase
    // 3. Removing extra spaces
    // 4. Removing common punctuation that might vary
    return content
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/[.,;:!?]/g, '');
  }

  filterParagraphsByContent(paragraphs, tableCellContents) {
    const nonTableParagraphs = paragraphs.filter(paragraph => {
      if (!paragraph.content || !paragraph.content.trim()) {
        return false; // Remove empty paragraphs
      }

      const normalizedParagraphContent = this.normalizeContentForComparison(paragraph.content);
      
      // Check if this paragraph content matches any table cell content
      const isTableContent = Array.from(tableCellContents).some(cellContent => {
        // Exact match
        if (normalizedParagraphContent === cellContent) {
          console.log(`DocumentProcessor: EXACT MATCH - Filtering out paragraph: "${paragraph.content.substring(0, 50)}..." (matches table cell)`);
          return true;
        }
        
        // Substring match (paragraph contains table cell content)
        if (normalizedParagraphContent.includes(cellContent) && cellContent.length > 5) {
          console.log(`DocumentProcessor: SUBSTRING MATCH - Filtering out paragraph: "${paragraph.content.substring(0, 50)}..." (contains table cell: "${cellContent.substring(0, 30)}...")`);
          return true;
        }
        
        // Reverse substring match (table cell contains paragraph content)
        if (cellContent.includes(normalizedParagraphContent) && normalizedParagraphContent.length > 5) {
          console.log(`DocumentProcessor: REVERSE MATCH - Filtering out paragraph: "${paragraph.content.substring(0, 50)}..." (contained in table cell)`);
          return true;
        }
        
        return false;
      });

      if (!isTableContent) {
        console.log(`DocumentProcessor: KEEPING paragraph: "${paragraph.content.substring(0, 50)}..." (not in table)`);
      }

      return !isTableContent;
    });

    console.log(`DocumentProcessor: Content-based filtering: ${paragraphs.length} paragraphs → ${nonTableParagraphs.length} non-table paragraphs`);
    return nonTableParagraphs;
  }

  filterLinesByContent(lines, tableCellContents) {
    const nonTableLines = lines.filter(line => {
      if (!line.content || !line.content.trim()) {
        return false; // Remove empty lines
      }

      const normalizedLineContent = this.normalizeContentForComparison(line.content);
      
      // Check if this line content matches any table cell content
      const isTableContent = Array.from(tableCellContents).some(cellContent => {
        // Exact match
        if (normalizedLineContent === cellContent) {
          console.log(`DocumentProcessor: EXACT MATCH - Filtering out line: "${line.content.substring(0, 50)}..." (matches table cell)`);
          return true;
        }
        
        // Substring match (line contains table cell content)
        if (normalizedLineContent.includes(cellContent) && cellContent.length > 5) {
          console.log(`DocumentProcessor: SUBSTRING MATCH - Filtering out line: "${line.content.substring(0, 50)}..." (contains table cell)`);
          return true;
        }
        
        // Reverse substring match (table cell contains line content)
        if (cellContent.includes(normalizedLineContent) && normalizedLineContent.length > 5) {
          console.log(`DocumentProcessor: REVERSE MATCH - Filtering out line: "${line.content.substring(0, 50)}..." (contained in table cell)`);
          return true;
        }
        
        return false;
      });

      if (!isTableContent) {
        console.log(`DocumentProcessor: KEEPING line: "${line.content.substring(0, 50)}..." (not in table)`);
      }

      return !isTableContent;
    });

    console.log(`DocumentProcessor: Content-based line filtering: ${lines.length} lines → ${nonTableLines.length} non-table lines`);
    return nonTableLines;
  }

  createStructuredTable(table, docx) {
    const { Table, TableRow, TableCell, Paragraph, TextRun, WidthType } = docx;

    console.log(`DocumentProcessor: Creating structured table with ${table.rowCount} rows and ${table.columnCount} columns`);

    // Group cells by row and column for proper structure
    const cellMatrix = {};
    table.cells?.forEach(cell => {
      if (!cellMatrix[cell.rowIndex]) {
        cellMatrix[cell.rowIndex] = {};
      }
      cellMatrix[cell.rowIndex][cell.columnIndex] = cell;
    });

    // Create table rows in proper order
    const tableRows = [];
    const sortedRowIndices = Object.keys(cellMatrix).sort((a, b) => parseInt(a) - parseInt(b));

    sortedRowIndices.forEach(rowIndex => {
      const row = cellMatrix[rowIndex];
      const sortedColIndices = Object.keys(row).sort((a, b) => parseInt(a) - parseInt(b));

      // Create table cells for this row
      const tableCells = [];

      // Ensure all columns are filled (fill missing cells with empty content)
      for (let colIndex = 0; colIndex < table.columnCount; colIndex++) {
        const cell = row[colIndex];
        const cellContent = cell?.content || '';

        tableCells.push(new TableCell({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: cellContent,
                  size: 20 // 10pt font
                })
              ]
            })
          ],
          width: {
            size: Math.floor(100 / table.columnCount), // Equal width distribution
            type: WidthType.PERCENTAGE
          }
        }));

        console.log(`DocumentProcessor: Added table cell [${rowIndex},${colIndex}] with content: "${cellContent.substring(0, 30)}..."`);
      }

      tableRows.push(new TableRow({
        children: tableCells
      }));

      console.log(`DocumentProcessor: Added table row ${parseInt(rowIndex) + 1} with ${tableCells.length} cells`);
    });

    // Create the final table
    const docxTable = new Table({
      rows: tableRows,
      width: {
        size: 100,
        type: WidthType.PERCENTAGE
      }
    });

    console.log(`DocumentProcessor: Created structured table with ${tableRows.length} rows`);
    return docxTable;
  }

  addTranslatedTextsToDOCX(children, translatedContent, docx) {
    console.log('DocumentProcessor: Adding translated texts to DOCX (fallback mode)');

    const { Paragraph, TextRun } = docx;

    if (translatedContent.translatedTexts && translatedContent.translatedTexts.length > 0) {
      translatedContent.translatedTexts.forEach((text, index) => {
        if (text && text.trim()) {
          children.push(new Paragraph({
            children: [
              new TextRun({
                text: text,
                size: 22 // 11pt font
              })
            ]
          }));
        }
      });
    } else {
      children.push(new Paragraph({
        children: [
          new TextRun({
            text: 'No translated content available.',
            size: 22
          })
        ]
      }));
    }

    console.log(`DocumentProcessor: Added ${children.length} text elements to DOCX`);
  }

  async createPDFWithExactLayout(translatedContent, outputPath) {
    return new Promise((resolve, reject) => {
      try {
        console.log('DocumentProcessor: Creating PDF with exact layout preservation');

        const doc = new PDFDocument({
          margin: 0, // No margins to preserve exact layout
          size: 'A4'
        });

        const stream = fs.createWriteStream(outputPath);
        doc.pipe(stream);

        // Process content without any additional metadata or labels
        if (translatedContent.originalContent) {
          this.renderExactContent(doc, translatedContent.originalContent);
        } else {
          // Fallback: render translated texts only
          this.renderTranslatedTextsOnly(doc, translatedContent);
        }

        doc.end();

        stream.on('finish', () => {
          console.log('DocumentProcessor: PDF creation completed');
          resolve();
        });

        stream.on('error', (error) => {
          console.error('DocumentProcessor: Error writing PDF:', error);
          reject(error);
        });

      } catch (error) {
        console.error('DocumentProcessor: Error in PDF creation:', error);
        reject(error);
      }
    });
  }

  renderExactContent(doc, originalContent) {
    console.log('DocumentProcessor: Rendering exact content structure');

    // Process each page exactly as it appears in original
    if (originalContent.pages) {
      originalContent.pages.forEach((page, pageIndex) => {
        if (pageIndex > 0) {
          doc.addPage();
        }

        console.log(`DocumentProcessor: Processing page ${page.pageNumber}`);

        // Render tables first (they have priority in layout)
        if (originalContent.tables) {
          originalContent.tables.forEach(table => {
            this.renderTableWithProportionalLayout(doc, table, page.pageNumber);
          });
        }

        // Render paragraphs that are not part of tables
        if (originalContent.paragraphs) {
          originalContent.paragraphs.forEach(paragraph => {
            if (paragraph.boundingRegions &&
                paragraph.boundingRegions.some(region => region.pageNumber === page.pageNumber)) {
              this.renderParagraphAtPosition(doc, paragraph);
            }
          });
        }

        // Fallback to lines if no paragraphs/tables
        if ((!originalContent.paragraphs || originalContent.paragraphs.length === 0) &&
            (!originalContent.tables || originalContent.tables.length === 0)) {
          if (page.lines) {
            page.lines.forEach(line => {
              this.renderLineAtPosition(doc, line);
            });
          }
        }
      });
    }
  }

  renderTableWithProportionalLayout(doc, table, pageNumber) {
    console.log(`DocumentProcessor: Rendering table with proportional layout for page ${pageNumber}`);

    // Get cells for this page
    const pageCells = table.cells?.filter(cell =>
      cell.boundingRegions &&
      cell.boundingRegions.some(region => region.pageNumber === pageNumber)
    ) || [];

    if (pageCells.length === 0) {
      console.log('DocumentProcessor: No table cells found for this page');
      return;
    }

    // Extract actual cell coordinates and dimensions from Azure data
    const cellPositions = [];
    let hasValidCoordinates = false;

    pageCells.forEach(cell => {
      if (cell.boundingRegions && cell.boundingRegions.length > 0) {
        const region = cell.boundingRegions[0];
        if (region.polygon && region.polygon.length >= 8) {
          // polygon: [x1, y1, x2, y2, x3, y3, x4, y4] - rectangle corners
          const [x1, y1, x2, y2, x3, y3, x4, y4] = region.polygon;

          // Calculate actual cell bounds
          const minX = Math.min(x1, x2, x3, x4);
          const maxX = Math.max(x1, x2, x3, x4);
          const minY = Math.min(y1, y2, y3, y4);
          const maxY = Math.max(y1, y2, y3, y4);

          // Validate coordinates
          if (isFinite(minX) && isFinite(maxX) && isFinite(minY) && isFinite(maxY)) {
            cellPositions.push({
              cell: cell,
              originalX: minX,
              originalY: minY,
              originalWidth: maxX - minX,
              originalHeight: maxY - minY,
              rowIndex: cell.rowIndex,
              columnIndex: cell.columnIndex,
              content: cell.content
            });
            hasValidCoordinates = true;
          }
        }
      }
    });

    if (!hasValidCoordinates || cellPositions.length === 0) {
      console.log('DocumentProcessor: No valid coordinates found, using fallback table rendering');
      this.renderFallbackTable(doc, table, pageCells);
      return;
    }

    console.log(`DocumentProcessor: Found ${cellPositions.length} cells with valid coordinates`);

    // Calculate scaling factors to fit PDF page
    const originalBounds = this.calculateTableBounds(cellPositions);
    const pdfBounds = this.calculatePDFBounds(doc);
    const scalingFactor = this.calculateScalingFactor(originalBounds, pdfBounds);

    console.log(`DocumentProcessor: Original table bounds:`, originalBounds);
    console.log(`DocumentProcessor: PDF bounds:`, pdfBounds);
    console.log(`DocumentProcessor: Scaling factor:`, scalingFactor);

    // Render each cell with proportional dimensions
    cellPositions.forEach(cellPos => {
      // Scale coordinates to fit PDF page
      const pdfX = pdfBounds.startX + ((cellPos.originalX - originalBounds.minX) * scalingFactor);
      const pdfY = pdfBounds.startY + ((cellPos.originalY - originalBounds.minY) * scalingFactor);
      const pdfWidth = cellPos.originalWidth * scalingFactor;
      const pdfHeight = cellPos.originalHeight * scalingFactor;

      // Validate scaled dimensions
      if (isFinite(pdfX) && isFinite(pdfY) && isFinite(pdfWidth) && isFinite(pdfHeight) &&
          pdfWidth > 0 && pdfHeight > 0) {

        // Draw cell border
        doc.rect(pdfX, pdfY, pdfWidth, pdfHeight).stroke();

        // Add cell content with proper padding
        if (cellPos.content && cellPos.content.trim()) {
          const padding = Math.min(5, pdfWidth * 0.1, pdfHeight * 0.1); // Adaptive padding
          const textX = pdfX + padding;
          const textY = pdfY + padding;
          const textWidth = pdfWidth - (padding * 2);
          const textHeight = pdfHeight - (padding * 2);

          if (textWidth > 0 && textHeight > 0) {
            // Calculate appropriate font size based on cell size
            const fontSize = Math.min(12, Math.max(8, pdfHeight * 0.3));

            doc.fontSize(fontSize)
               .font('Helvetica')
               .text(cellPos.content, textX, textY, {
                 width: textWidth,
                 height: textHeight,
                 align: 'left',
                 ellipsis: true
               });
          }
        }

        console.log(`DocumentProcessor: Rendered cell [${cellPos.rowIndex},${cellPos.columnIndex}] at (${pdfX.toFixed(1)}, ${pdfY.toFixed(1)}) size ${pdfWidth.toFixed(1)}x${pdfHeight.toFixed(1)}`);
      }
    });

    // Move cursor below the table
    const tableEndY = pdfBounds.startY + (originalBounds.height * scalingFactor);
    if (isFinite(tableEndY)) {
      doc.y = tableEndY + 20;
    }

    console.log(`DocumentProcessor: Successfully rendered proportional table with ${cellPositions.length} cells`);
  }

  calculateTableBounds(cellPositions) {
    const minX = Math.min(...cellPositions.map(pos => pos.originalX));
    const maxX = Math.max(...cellPositions.map(pos => pos.originalX + pos.originalWidth));
    const minY = Math.min(...cellPositions.map(pos => pos.originalY));
    const maxY = Math.max(...cellPositions.map(pos => pos.originalY + pos.originalHeight));

    return {
      minX,
      minY,
      maxX,
      maxY,
      width: maxX - minX,
      height: maxY - minY
    };
  }

  calculatePDFBounds(doc) {
    const margin = 50;
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;

    return {
      startX: margin,
      startY: doc.y || margin,
      maxWidth: pageWidth - (margin * 2),
      maxHeight: pageHeight - (margin * 2)
    };
  }

  calculateScalingFactor(originalBounds, pdfBounds) {
    // Calculate scaling factor to fit table in PDF page while maintaining proportions
    const widthScale = pdfBounds.maxWidth / originalBounds.width;
    const heightScale = pdfBounds.maxHeight / originalBounds.height;

    // Use the smaller scale to ensure table fits completely
    const scalingFactor = Math.min(widthScale, heightScale, 1.0); // Don't scale up, only down

    return scalingFactor;
  }

  renderFallbackTable(doc, table, pageCells) {
    console.log('DocumentProcessor: Rendering fallback table with equal divisions');

    // Group cells by row and column
    const cellMatrix = {};
    pageCells.forEach(cell => {
      if (!cellMatrix[cell.rowIndex]) {
        cellMatrix[cell.rowIndex] = {};
      }
      cellMatrix[cell.rowIndex][cell.columnIndex] = cell;
    });

    // Use fixed dimensions for fallback
    const margin = 50;
    const tableWidth = doc.page.width - (margin * 2);
    const cellWidth = tableWidth / (table.columnCount || 1);
    const cellHeight = 30;

    const rows = Object.keys(cellMatrix).sort((a, b) => parseInt(a) - parseInt(b));
    let startY = doc.y || margin;

    rows.forEach((rowIndex, rowNum) => {
      const row = cellMatrix[rowIndex];
      const cols = Object.keys(row).sort((a, b) => parseInt(a) - parseInt(b));

      cols.forEach((colIndex, colNum) => {
        const cell = row[colIndex];
        const cellX = margin + (colNum * cellWidth);
        const cellY = startY + (rowNum * cellHeight);

        // Draw cell border
        doc.rect(cellX, cellY, cellWidth, cellHeight).stroke();

        // Add cell content
        if (cell.content && cell.content.trim()) {
          const padding = 5;
          doc.fontSize(10)
             .font('Helvetica')
             .text(cell.content, cellX + padding, cellY + padding, {
               width: cellWidth - (padding * 2),
               height: cellHeight - (padding * 2),
               align: 'left',
               ellipsis: true
             });
        }
      });
    });

    // Move cursor below table
    doc.y = startY + (rows.length * cellHeight) + 20;
  }

  renderParagraphAtPosition(doc, paragraph) {
    // Render paragraph without any extra labels
    doc.fontSize(11)
       .font('Helvetica')
       .text(paragraph.content, {
         width: 500,
         align: 'left'
       });
    doc.moveDown(0.3);
  }

  renderLineAtPosition(doc, line) {
    // Render line without any extra labels
    doc.fontSize(11)
       .font('Helvetica')
       .text(line.content, {
         width: 500,
         align: 'left'
       });
    doc.moveDown(0.2);
  }

  renderTranslatedTextsOnly(doc, translatedContent) {
    console.log('DocumentProcessor: Rendering translated texts only (no structure)');

    if (translatedContent.translatedTexts && translatedContent.translatedTexts.length > 0) {
      translatedContent.translatedTexts.forEach(text => {
        if (text && text.trim()) {
          doc.fontSize(11)
             .font('Helvetica')
             .text(text, {
               width: 500,
               align: 'left'
             });
          doc.moveDown(0.3);
        }
      });
    }
  }

  async createTextDocument(translatedContent, outputPath) {
    console.log('DocumentProcessor: Creating text document');

    let content = '';

    if (translatedContent.translatedTexts && translatedContent.translatedTexts.length > 0) {
      translatedContent.translatedTexts.forEach(text => {
        if (text && text.trim()) {
          content += text + '\n\n';
        }
      });
    } else {
      content = 'No translated content available.\n';
    }

    fs.writeFileSync(outputPath, content, 'utf8');
    console.log('DocumentProcessor: Text document created successfully');
  }
}

module.exports = new DocumentProcessor();