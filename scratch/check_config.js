const fs = require('fs');
const path = require('path');

const configContent = fs.readFileSync('config.js', 'utf8');
// Evaluate the config
const wrapped = configContent + '\n;SITE_CONFIG;';
const SITE_CONFIG = eval(wrapped);

function checkObj(obj, prefix = '') {
  if (!obj) return;
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'object' && v !== null) {
      checkObj(v, path);
    } else {
      if (v === '' || v === null || v === undefined) {
        console.log(`${path} is empty: ${v}`);
      }
    }
  }
}

console.log('Checking SITE_CONFIG for empty/null values...');
checkObj(SITE_CONFIG);
