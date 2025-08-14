const fs = require('fs');
const path = require('path');

// Read the current Orders.tsx file and log the content around line 719
const filePath = path.join(__dirname, '..', 'pages', 'Orders.tsx');

try {
  console.log('=== ORDERS.TSX FILE DEBUG ===');
  console.log(`Attempting to read file: ${filePath}`);
  
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  console.log(`Total lines in file: ${lines.length}`);
  console.log('');

  // Show lines around 719
  const startLine = Math.max(0, 715);
  const endLine = Math.min(lines.length - 1, 725);

  console.log(`Lines ${startLine + 1} to ${endLine + 1}:`);
  for (let i = startLine; i <= endLine; i++) {
    const lineNum = i + 1;
    const line = lines[i] || '<EOF>';
    console.log(`${lineNum.toString().padStart(3, ' ')}: ${line}`);
  }

  console.log('');
  console.log('Last 10 lines of file:');
  const lastLines = lines.slice(-10);
  lastLines.forEach((line, index) => {
    const lineNum = lines.length - 10 + index + 1;
    console.log(`${lineNum.toString().padStart(3, ' ')}: ${line}`);
  });

  // Check for unterminated strings in the problematic area
  console.log('');
  console.log('=== CHECKING FOR UNTERMINATED STRINGS ===');
  for (let i = Math.max(0, 715); i < Math.min(lines.length, 725); i++) {
    const line = lines[i];
    if (line && line.includes('className=')) {
      console.log(`Line ${i + 1} contains className: ${line}`);
      // Check if quotes are balanced
      const doubleQuotes = (line.match(/"/g) || []).length;
      const singleQuotes = (line.match(/'/g) || []).length;
      console.log(`  Double quotes: ${doubleQuotes}, Single quotes: ${singleQuotes}`);
    }
  }

} catch (error) {
  console.error('Error reading Orders.tsx file:', error.message);
  console.error('Full error:', error);
}