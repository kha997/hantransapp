const fs = require('fs');
const path = require('path');

// Read the current Orders.tsx file and log the content around line 245
const filePath = path.join(__dirname, 'pages', 'Orders.tsx');

try {
  console.log('=== ORDERS.TSX LINE 245 DEBUG ===');
  console.log(`Reading file: ${filePath}`);

  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  console.log(`Total lines in file: ${lines.length}`);
  console.log('');

  // Show lines around 245 (the problematic line)
  const startLine = Math.max(0, 240);
  const endLine = Math.min(lines.length - 1, 250);

  console.log(`Lines ${startLine + 1} to ${endLine + 1}:`);
  for (let i = startLine; i <= endLine; i++) {
    const lineNum = i + 1;
    const line = lines[i] || '<EOF>';
    const marker = lineNum === 245 ? ' <<<< PROBLEM LINE' : '';
    console.log(`${lineNum.toString().padStart(3, ' ')}: ${line}${marker}`);
  }

  // Check specifically line 245
  console.log('');
  console.log('=== LINE 245 ANALYSIS ===');
  if (lines[244]) { // Array is 0-indexed, so line 245 is index 244
    const line245 = lines[244];
    console.log(`Line 245 content: "${line245}"`);
    console.log(`Line 245 length: ${line245.length}`);
    console.log(`Last character: "${line245.slice(-1)}" (char code: ${line245.charCodeAt(line245.length - 1)})`);
    
    // Check if it ends with semicolon
    if (line245.endsWith(';')) {
      console.log('❌ Line 245 DOES end with semicolon - this is the problem!');
    } else if (line245.endsWith(',')) {
      console.log('✅ Line 245 ends with comma - this should be correct');
    } else {
      console.log(`⚠️  Line 245 ends with unexpected character: "${line245.slice(-1)}"`);
    }
  } else {
    console.log('❌ Line 245 does not exist in the file!');
  }

  // Check the toast call structure
  console.log('');
  console.log('=== TOAST CALL STRUCTURE ===');
  const toastStartLine = lines.findIndex(line => line.includes('toast({'));
  if (toastStartLine !== -1) {
    console.log(`Toast call starts at line ${toastStartLine + 1}`);
    for (let i = toastStartLine; i < Math.min(toastStartLine + 10, lines.length); i++) {
      const lineNum = i + 1;
      const line = lines[i];
      console.log(`${lineNum.toString().padStart(3, ' ')}: ${line}`);
    }
  }

} catch (error) {
  console.error('Error reading Orders.tsx file:', error.message);
  console.error('Full error:', error);
}