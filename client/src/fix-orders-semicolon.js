const fs = require('fs');
const path = require('path');

// Fix the semicolon issue on line 245 of Orders.tsx
const filePath = path.join(__dirname, 'pages', 'Orders.tsx');

try {
  console.log('=== FIXING ORDERS.TSX SEMICOLON ISSUE ===');
  console.log(`Reading file: ${filePath}`);

  let content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  console.log(`Total lines in file: ${lines.length}`);

  // Check line 245 (index 244)
  if (lines[244]) {
    const originalLine = lines[244];
    console.log(`Original line 245: "${originalLine}"`);

    // Replace semicolon with comma at the end of the description line
    const fixedLine = originalLine.replace(/`;$/, '`,');
    
    if (fixedLine !== originalLine) {
      lines[244] = fixedLine;
      console.log(`Fixed line 245: "${fixedLine}"`);

      // Write the fixed content back to file
      const fixedContent = lines.join('\n');
      fs.writeFileSync(filePath, fixedContent, 'utf8');
      
      console.log('✅ Successfully fixed the semicolon issue!');
    } else {
      console.log('⚠️  No semicolon found at end of line 245');
    }
  } else {
    console.log('❌ Line 245 does not exist in the file!');
  }

} catch (error) {
  console.error('Error fixing Orders.tsx file:', error.message);
}