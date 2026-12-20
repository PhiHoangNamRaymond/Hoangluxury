// Website and API geo/language restriction. Country is trusted Cloudflare metadata only.
// forms-worker.js applies this guard before forwarding pages or processing forms.
// KP (Triều Tiên) thêm 20/12/2026; chỉ chặn theo quốc gia, không chặn tiếng Hàn.
export const blockedCountries = new Set(['VN', 'CN', 'HK', 'LA', 'KH', 'MM', 'KP']);
// Chặn theo ngôn ngữ ưu tiên đầu tiên của trình duyệt (20/12/2026): tiếng Việt (vi),
// Trung (zh, mọi biến thể), Lào (lo), Khmer (km), Miến Điện / Burmese (my).
// Ngôn ngữ đứng sau (vd. "en-US,vi;q=0.8") không bị chặn; bot không gửi các mã này.
export const blockedLanguagePattern = /^\s*(?:vi|zh|lo|km|my)(?:[-_;,]|$)/i;
export const isBlockedLanguage = (acceptLanguage) => blockedLanguagePattern.test(acceptLanguage || '');
export const maintenanceImagePath = '/unavailable/Maintenance%20HLT.png';
const maintenanceHtml = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>This Page Is Currently Unavailable | Hoang Luxury Travel</title><style>html,body{margin:0;min-height:100%;background:#fff}body{min-height:100vh;min-height:100svh;display:grid;place-items:center}img{display:block;width:100%;max-width:1536px;max-height:100vh;max-height:100svh;object-fit:contain}</style></head><body><img src="${maintenanceImagePath}" width="1536" height="1024" alt="Hoang Luxury Travel. This page is currently unavailable. Please try again later."></body></html>`;

export async function handleCountryRequest(request, fetchOrigin = fetch) {
  const url = new URL(request.url);
  if (!['hoangluxury.travel', 'www.hoangluxury.travel'].includes(url.hostname)) {
    return new Response('Forbidden', { status: 403, headers: { 'Cache-Control': 'no-store' } });
  }
  const country = request.cf?.country;
  // Only the supplied public maintenance image is exempt, never /admin or assets.
  const isMaintenanceImage = url.pathname === maintenanceImagePath && ['GET', 'HEAD'].includes(request.method);
  const blocked = blockedCountries.has(country) || isBlockedLanguage(request.headers.get('Accept-Language'));
  if (!blocked || isMaintenanceImage) return fetchOrigin(request);
  const headers = {
    'Content-Type': 'text/html; charset=UTF-8',
    'Cache-Control': 'private, no-store, max-age=0',
    'CDN-Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  };
  return new Response(request.method === 'HEAD' ? null : maintenanceHtml, { status: 403, headers });
}

export default { fetch: request => handleCountryRequest(request) };
