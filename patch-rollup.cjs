const fs = require('fs');
const filePath = 'node_modules/rollup/dist/native.js';
if (fs.existsSync(filePath)) {
  let content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes('@rollup/wasm-node')) {
    content = 'module.exports = require("@rollup/wasm-node/dist/native.js");\n' + content;
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Successfully patched rollup native fallback to @rollup/wasm-node');
  }
}
