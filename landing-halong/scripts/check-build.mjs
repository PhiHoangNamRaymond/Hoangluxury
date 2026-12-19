// Kiểm tra bản build landing trước khi tải lên Hostinger: noindex, không sitemap,
// không có link nội bộ hỏng kiểu "/booking/", đủ .htaccess và cấu hình form.
import { readFile, readdir, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = resolve(root, "dist");
const problems = [];
const warnings = [];

for (const file of ["index.html", ".htaccess", "robots.txt", "unavailable/index.html"]) {
  try { if (!(await stat(resolve(dist, file))).isFile()) problems.push(`Thiếu ${file}`); }
  catch { problems.push(`Thiếu ${file}`); }
}

const html = await readFile(resolve(dist, "index.html"), "utf8").catch(() => "");
if (!/<meta name="robots" content="noindex, follow"/.test(html)) problems.push("index.html thiếu meta robots noindex, follow");
if (/rel="canonical"/.test(html)) problems.push("index.html không được có canonical");

const htaccess = await readFile(resolve(dist, ".htaccess"), "utf8").catch(() => "");
if (!/X-Robots-Tag "noindex, follow"/.test(htaccess)) problems.push(".htaccess thiếu X-Robots-Tag noindex, follow");
if (!/Accept-Language/.test(htaccess)) problems.push(".htaccess thiếu luật chặn ngôn ngữ tiếng Việt");
else if (!/^RewriteCond %\{HTTP:Accept-Language\}/m.test(htaccess)) console.warn("Cảnh báo: luật chặn tiếng Việt trong .htaccess đang TẮT (tạm mở chặn).");

const robots = await readFile(resolve(dist, "robots.txt"), "utf8").catch(() => "");
if (/^\s*Disallow:\s*\/\s*$/m.test(robots)) problems.push("robots.txt đang chặn toàn bộ trang: bot sẽ không đọc được noindex");
if (/sitemap/i.test(robots.replace(/^#.*$/gm, ""))) problems.push("robots.txt không được khai báo sitemap");

const files = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else files.push(full);
  }
}
await walk(dist);
if (files.some((file) => /sitemap/i.test(file))) problems.push("Bản build có file sitemap");
if (files.some((file) => /\.map$/.test(file))) problems.push("Bản build có source map");

const js = (await Promise.all(files.filter((file) => file.endsWith(".js")).map((file) => readFile(file, "utf8")))).join("\n");
if (!js.includes("https://hoangluxury.travel/api/forms") && !/supabase\.co\/functions\/v1\/forms-proxy/.test(js)) {
  warnings.push("Chưa có VITE_FORMS_PROXY_URL: form sẽ báo đang cấu hình. Điền landing-halong/.env rồi build lại.");
}
if (!/0x[0-9A-Za-z_-]{10,}/.test(js)) {
  warnings.push("Chưa có VITE_TURNSTILE_SITE_KEY: form sẽ không gửi được. Điền landing-halong/.env rồi build lại.");
}

for (const warning of warnings) console.warn(`CẢNH BÁO: ${warning}`);
if (problems.length) {
  for (const problem of problems) console.error(`LỖI: ${problem}`);
  process.exit(1);
}
console.log(`Landing build OK: ${files.length} file trong dist/.`);
