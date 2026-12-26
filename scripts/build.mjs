// يبني الموقع وإعدادات التطبيقين من app-config.json — لا تعدّل الملفات الناتجة يدوياً
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const path = (...p) => join(root, ...p);
const read = (p) => readFileSync(path(p), 'utf8');
const write = (p, data) => { mkdirSync(dirname(path(p)), { recursive: true }); writeFileSync(path(p), data); };

const cfg = JSON.parse(read('app-config.json'));
for (const k of ['storeName', 'shortName', 'customerAppName', 'adminAppName', 'logoPath', 'siteUrl']) {
  if (typeof cfg[k] !== 'string' || !cfg[k].trim()) throw new Error(`app-config.json: الحقل ${k} مطلوب`);
}
for (const k of ['storeName', 'shortName', 'customerAppName', 'adminAppName']) {
  if (/["'`\\<>&$\n]/.test(cfg[k])) throw new Error(`app-config.json: الحقل ${k} يحتوي رمزاً غير مسموح ( " ' \` \\ < > & $ )`);
}
for (const k of ['onesignalAppId', 'onesignalAdminAppId']) {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(cfg[k])) throw new Error(`app-config.json: ${k} غير صالح`);
}
const site = new URL(cfg.siteUrl);
if (site.protocol !== 'https:') throw new Error('siteUrl يجب أن يبدأ بـ https://');
if (!existsSync(path(cfg.logoPath))) throw new Error(`ملف الشعار غير موجود: ${cfg.logoPath}`);
const logo = readFileSync(path(cfg.logoPath));

// لون الخلفية: لون زاوية الشعار إن كانت معتمة، وإلا أبيض
const { data: px } = await sharp(logo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const bg = px[3] === 255 ? '#' + [px[0], px[1], px[2]].map((v) => v.toString(16).padStart(2, '0')).join('') : '#ffffff';

// صورة بمقاس محدد، يشغل الشعار منها النسبة scale
async function image(w, h, scale, background) {
  const s = Math.round(Math.min(w, h) * scale);
  const inner = await sharp(logo).resize(s, s, { fit: 'contain', background: '#00000000' }).png().toBuffer();
  return sharp({ create: { width: w, height: h, channels: 4, background } })
    .composite([{ input: inner }]).png().toBuffer();
}
const uri = (b) => 'data:image/png;base64,' + b.toString('base64');

// ---------- الموقع ----------
const headerLogo = await sharp(logo).resize(512, 512, { fit: 'inside', withoutEnlargement: true }).png().toBuffer();
const icons = { i192: uri(await image(192, 192, 1, bg)), i512: uri(await image(512, 512, 1, bg)), iap: uri(await image(180, 180, 1, bg)) };
const version = createHash('sha1').update(logo).digest('hex').slice(0, 8);
const fill = (s) => s
  .replaceAll('__STORE__', () => cfg.storeName)
  .replaceAll('__BRAND__', () => cfg.shortName)
  .replaceAll('__HOST__', () => site.hostname)
  .replaceAll('__ASSET_V__', version)
  .replaceAll('__OS_APP_ID__', cfg.onesignalAppId)
  .replaceAll('__OS_ADMIN_APP_ID__', cfg.onesignalAdminAppId);
const native = fill(read('src/native.js'));
const worker = fill(read('src/worker.js'))
  .replace('__ICONS__', () => JSON.stringify(icons))
  .replace('__LOGO__', () => JSON.stringify(uri(headerLogo)))
  .replace('__NATIVE_STRING__', () => JSON.stringify(native));
write('dist/_worker.js', 'const HTML=' + JSON.stringify(fill(read('src/index.html')).replace('__NATIVE__', () => native)) + ';\n' + worker);

// ---------- تطبيقا أندرويد ----------
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const apps = [
  { dir: 'customer', id: 'com.wasel.customer', name: cfg.customerAppName, start: '/', agent: 'WaselCustomerApp' },
  { dir: 'admin', id: 'com.wasel.admin', name: cfg.adminAppName, start: '/#admin', agent: 'WaselAdminApp' },
];
const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

for (const app of apps) {
  const base = `apps/${app.dir}`;
  write(`${base}/capacitor.config.json`, JSON.stringify({
    appId: app.id,
    appName: app.name,
    webDir: 'www',
    server: { url: site.origin + app.start, errorPath: 'index.html' },
    android: { appendUserAgent: app.agent, adjustMarginsForEdgeToEdge: 'auto' },
  }, null, 2) + '\n');
  // تظهر عند تعذر الاتصال بالإنترنت
  write(`${base}/www/index.html`, `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${app.name}</title><body style="font-family:sans-serif;text-align:center;padding:30vh 24px"><h2>${app.name}</h2><p>تعذر الاتصال، تحقق من الإنترنت.</p><button style="font-size:1.1rem;padding:10px 24px" onclick="location.replace('${site.origin + app.start}')">إعادة المحاولة</button></body></html>\n`);

  const res = `${base}/android/app/src/main/res`;
  if (!existsSync(path(res))) continue; // قبل تنفيذ cap add android
  let strings = read(`${res}/values/strings.xml`);
  for (const key of ['app_name', 'title_activity_main']) {
    strings = strings.replace(new RegExp(`(<string name="${key}">)[^<]*(</string>)`), (_, a, b) => a + xml(app.name) + b);
  }
  write(`${res}/values/strings.xml`, strings);
  write(`${res}/values/ic_launcher_background.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${bg}</color>\n</resources>\n`);
  for (const [d, k] of Object.entries(densities)) {
    const legacy = await image(48 * k, 48 * k, 1, bg);
    write(`${res}/mipmap-${d}/ic_launcher.png`, legacy);
    write(`${res}/mipmap-${d}/ic_launcher_round.png`, await image(48 * k, 48 * k, 0.85, bg));
    write(`${res}/mipmap-${d}/ic_launcher_foreground.png`, await image(108 * k, 108 * k, 0.67, '#00000000'));
  }
  // استبدال شاشة البداية الافتراضية الخاصة بـ Capacitor
  for (const folder of readdirSync(path(res))) {
    const file = `${res}/${folder}/splash.png`;
    if (!existsSync(path(file))) continue;
    const { width, height } = await sharp(readFileSync(path(file))).metadata();
    write(file, await image(width, height, 0.4, bg));
  }
}
console.log(`تم البناء: ${cfg.storeName} | ${cfg.customerAppName} | ${cfg.adminAppName}`);
