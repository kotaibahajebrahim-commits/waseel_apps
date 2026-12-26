# wasel-apps

موقع المتجر (Cloudflare Worker) وتطبيقا أندرويد (Capacitor): العملاء والإدارة.

## الإعدادات المركزية: `app-config.json`
| الحقل | المعنى |
|---|---|
| `storeName` | اسم المتجر الكامل (الفواتير والرسائل والإشعارات) |
| `shortName` | الاسم المختصر (رأس الموقع وعنوان الصفحة) |
| `customerAppName` / `adminAppName` | اسم كل تطبيق |
| `logoPath` | الشعار (PNG مربع، 1024×1024 مستحسن) |
| `siteUrl` | رابط الموقع الذي يفتحه التطبيقان |

عدّل الملف أو استبدل الشعار ثم ادفع التغيير إلى `main`. يبني GitHub Actions ملفي APK و`_worker.js`
وتُنشر ملفات APK في قسم **Releases** (و`_worker.js` في تبويب Actions ← Artifacts).

- **الموقع:** ينشر تلقائياً إن أضفت السرّين `CLOUDFLARE_API_TOKEN` و`CLOUDFLARE_ACCOUNT_ID`، وإلا ارفع `_worker.js` يدوياً كالمعتاد.
- **التطبيقان:** الاسم والأيقونة المثبتان على الهاتف لا يتغيران إلا بتثبيت APK الجديد.
- **التوقيع:** السر `ANDROID_KEYSTORE_BASE64` إلزامي (بدونه يتوقف البناء). استخدم القيمة نفسها دائماً. لا ترفع ملف المفتاح إلى المستودع.

المصدر في `src/`؛ الملف `dist/_worker.js` ناتج ولا يُعدَّل يدوياً.
للبناء محلياً: `npm ci && npm ci --prefix apps/customer && npm ci --prefix apps/admin && npm run sync`

## الإشعارات (OneSignal)
| أين | ماذا |
|---|---|
| Firebase | أنشئ مشروعاً ثم Project settings ← Service accounts ← Generate new private key |
| لوحة OneSignal ← Settings ← Push Platforms ← Google Android (FCM) | ارفع ملف JSON السابق. **لا تضعه في المستودع** |
| لوحة OneSignal ← Settings ← Keys & IDs | أنشئ REST API Key |
| Cloudflare Pages ← wasel-store ← Settings ← Variables and Secrets | أضف السر `ONESIGNAL_API_KEY` ثم أعد النشر |

- `onesignalAppId` و`onesignalAdminAppId` في `app-config.json` يشيران حالياً إلى التطبيق نفسه.
  لفصلهما: أنشئ تطبيقاً ثانياً في OneSignal، ضع معرّفه في `onesignalAdminAppId`، وارفع إليه ملف Firebase نفسه، وأضف `ONESIGNAL_ADMIN_API_KEY`.
- إشعارات الإدارة تُرسل فقط للأجهزة التي سُجّل دخولها بكلمة المرور، ويُلغى التسجيل عند تسجيل الخروج.

## تحميل التطبيقين
`https://github.com/<user>/wasel-apps/releases/latest/download/wasel-customer.apk`
`https://github.com/<user>/wasel-apps/releases/latest/download/wasel-admin.apk`

يتطلب Android 7 أو أحدث.
