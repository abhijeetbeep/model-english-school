const fs = require('fs');

const script = fs.readFileSync('script.js', 'utf8');

// Find all matches for .src or src= or dataset.src
console.log('--- Search src occurrences ---');
const regex = /src\s*=\s*|dataset\.src|\.src\b/g;
let match;
while ((match = regex.exec(script)) !== null) {
  const lineStart = script.lastIndexOf('\n', match.index) + 1;
  const lineEnd = script.indexOf('\n', match.index);
  const line = script.substring(lineStart, lineEnd === -1 ? script.length : lineEnd);
  console.log(line.trim());
}
