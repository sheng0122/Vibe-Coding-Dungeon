#!/usr/bin/env node

/**
 * Build Script - 模組打包工具
 * 將 src/ 中的所有 ES6 模組打包成單一 index.html
 * 保留所有視覺效果、CSS、資源路徑
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 Starting build process...\n');

// 讀取原始 HTML 模板
const templatePath = './index.html';
const originalHTML = fs.readFileSync(templatePath, 'utf-8');

// 提取 HTML 結構（只移除遊戲程式碼的 script，保留 CSS 和 CDN）
// 找到最後一個 <script> 標籤（包含遊戲程式碼的那個）
const lastScriptStart = originalHTML.lastIndexOf('<script>');
const lastScriptEnd = originalHTML.lastIndexOf('</script>') + '</script>'.length;

// 分割 HTML：前半部（到最後一個 script 之前）+ 佔位符 + 後半部（最後一個 script 之後）
const htmlBefore = originalHTML.substring(0, lastScriptStart);
const htmlAfter = originalHTML.substring(lastScriptEnd);
const htmlWithoutScript = htmlBefore + '<!-- MODULE_PLACEHOLDER -->' + htmlAfter;

// 收集所有 JS 模組
const modules = [];

function readModulesFromDir(dirPath, basePath = '') {
    const files = fs.readdirSync(dirPath);

    files.forEach(file => {
        const fullPath = path.join(dirPath, file);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
            readModulesFromDir(fullPath, path.join(basePath, file));
        } else if (file.endsWith('.js')) {
            const content = fs.readFileSync(fullPath, 'utf-8');
            const moduleName = path.join(basePath, file).replace(/\\/g, '/');

            console.log(`📦 Found module: ${moduleName}`);

            modules.push({
                name: moduleName,
                content: content
            });
        }
    });
}

// 掃描 src/ 目錄
console.log('\n📂 Scanning src/ directory...\n');
readModulesFromDir('./src');

// 轉換 ES6 模組為單一腳本
console.log(`\n✅ Found ${modules.length} modules\n`);
console.log('🔧 Converting ES6 modules to bundled script...\n');

let bundledCode = '// ===== BUNDLED MODULES =====\n';
bundledCode += '// Auto-generated from src/\n\n';

// 移除 export/import 語句，建立全域變數
modules.forEach(mod => {
    let code = mod.content;

    // 移除 import 語句
    code = code.replace(/import\s+{[^}]+}\s+from\s+['"][^'"]+['"]\s*;?\s*/g, '');
    code = code.replace(/import\s+\*\s+as\s+\w+\s+from\s+['"][^'"]+['"]\s*;?\s*/g, '');
    code = code.replace(/import\s+\w+\s+from\s+['"][^'"]+['"]\s*;?\s*/g, '');

    // 移除 export 關鍵字，保留類別和函式定義
    code = code.replace(/export\s+class\s+/g, 'class ');
    code = code.replace(/export\s+function\s+/g, 'function ');
    code = code.replace(/export\s+const\s+/g, 'const ');
    code = code.replace(/export\s+{[^}]+}\s*;?\s*/g, '');

    bundledCode += `// ----- ${mod.name} -----\n`;
    bundledCode += code + '\n\n';
});

// 組合最終 HTML
let finalHTML = htmlWithoutScript.replace(
    '<!-- MODULE_PLACEHOLDER -->',
    `<script>\n${bundledCode}\n</script>`
);

// 寫入輸出檔案
const outputPath = './index-modular.html';
fs.writeFileSync(outputPath, finalHTML, 'utf-8');

console.log('✨ Build complete!\n');
console.log(`📄 Output: ${outputPath}`);
console.log(`📊 File size: ${(fs.statSync(outputPath).size / 1024).toFixed(2)} KB`);
console.log(`🎯 Original size: ${(fs.statSync(templatePath).size / 1024).toFixed(2)} KB\n`);
console.log('🎮 Ready to test! Open index-modular.html in browser.\n');
