// Build landing cho Hostinger: chạy trong thư mục con của vn.hoangluxurytravel.com
// (chủ website chốt 20/12/2026: một tên miền cho 2 landing, chia /sapa/ và /halong/).
// Bản Vercel vẫn build bằng `npm run build` ở gốc tên miền, không qua file này.
//
// 1. vite build với LANDING_BASE: JS, CSS, ảnh và favicon trong index.html có tiền tố thư mục.
// 2. Sửa các đường dẫn tuyệt đối mà Vite không xử lý: trang Zalo trong public/unavailable/
//    và .htaccess (luật chặn ngôn ngữ / quốc gia, chuyển hướng đường dẫn lạ).
// 3. Chạy check-build như bản thường, rồi kiểm tra không còn đường dẫn gốc "/" sót lại.
import { execFileSync } from "node:child_process";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { LANDING_BASE, LANDING_URL } from "./build-hostinger-config.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = resolve(root, "dist");
if (!/^\/[a-z0-9-]+\/$/.test(LANDING_BASE)) throw new Error("LANDING_BASE phải dạng /ten-thu-muc/");
const escaped = LANDING_BASE; // chỉ có chữ, số, gạch ngang: dùng thẳng trong regex .htaccess
const run = (args) => execFileSync(process.execPath, args, { cwd: root, stdio: "inherit", env: { ...process.env, LANDING_BASE } });

run([resolve(root, "../node_modules/vite/bin/vite.js"), "build"]);

// Trang Zalo: /unavailable/... -> /sapa/unavailable/...
async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else out.push(full);
  }
  return out;
}
for (const file of await walk(resolve(dist, "unavailable"))) {
  if (!/\.(?:html|css|js)$/.test(file)) continue;
  const text = await readFile(file, "utf8");
  const next = text.replace(/(["'(])\/unavailable\//g, `$1${LANDING_BASE}unavailable/`);
  if (next !== text) await writeFile(file, next);
}

// .htaccess: các luật viết cho gốc tên miền -> thư mục con.
const htPath = resolve(dist, ".htaccess");
let ht = await readFile(htPath, "utf8");
const replacements = [
  [/^RewriteBase \/$/m, `RewriteBase ${LANDING_BASE}`],
  [/^RewriteCond %\{REQUEST_URI\} !\^\/assets\/$/m, `RewriteCond %{REQUEST_URI} !^${escaped}assets/`],
  [/^RewriteCond %\{REQUEST_URI\} !\^\/unavailable\/$/m, `RewriteCond %{REQUEST_URI} !^${escaped}unavailable/`],
  [/^RewriteCond %\{REQUEST_URI\} !\^\/\(\?:favicon/m, `RewriteCond %{REQUEST_URI} !^${escaped}(?:favicon`],
  [/^RewriteRule \^ \/unavailable\/index\.html \[L\]$/m, `RewriteRule ^ ${LANDING_BASE}unavailable/index.html [L]`],
  [/^RewriteRule \^ \/ \[R=302,L\]$/m, `RewriteRule ^ ${LANDING_BASE} [R=302,L]`],
];
for (const [pattern, value] of replacements) {
  if (!pattern.test(ht)) throw new Error(`.htaccess: không tìm thấy luật ${pattern} để đổi sang ${LANDING_BASE}. Sửa build-hostinger.mjs theo .htaccess mới.`);
  ht = ht.replace(pattern, value);
}
ht = `# BẢN HOSTINGER: ${LANDING_URL} (thư mục public_html/vn${LANDING_BASE.replace(/\/$/, "")}/).\n# Tạo bởi scripts/build-hostinger.mjs từ public/.htaccess, đừng sửa tay trong dist.\n${ht}`;
await writeFile(htPath, ht);

run([resolve(root, "scripts/check-build.mjs")]);

// Không còn đường dẫn gốc "/..." nội bộ nào trong HTML, CSS, JS của landing và trang Zalo.
const problems = [];
for (const file of await walk(dist)) {
  if (!/\.(?:html|css)$/.test(file) && !/unavailable[\\/]main\.js$/.test(file)) continue;
  const text = await readFile(file, "utf8");
  for (const match of text.matchAll(/(?:href|src|content)=["'](\/(?!\/)[^"']*)["']|url\((\/(?!\/)[^)]*)\)/g)) {
    const path = match[1] || match[2];
    if (!path.startsWith(LANDING_BASE)) problems.push(`${relative(dist, file)}: ${path}`);
  }
}
if (problems.length) {
  for (const problem of problems.slice(0, 20)) console.error(`LỖI đường dẫn ngoài ${LANDING_BASE}: ${problem}`);
  process.exit(1);
}
console.log(`Bản Hostinger OK cho ${LANDING_URL}`);
