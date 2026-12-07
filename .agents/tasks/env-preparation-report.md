# تقرير تجهيز Environment Variables — AlUla Beauty Home (Frontend)

تاريخ التنفيذ: 2026 (تلقائي)
النطاق: ملفات البيئة فقط — `.env.local` و `.env.example`. لا تغييرات أخرى في الكود. لا Deploy ولا Push.

## 1. نتيجة فحص الكود (Env Vars المستخدمة فعلياً)

تم فحص جميع الملفات المتتبعة في Git (grep على `process.env` و `NEXT_PUBLIC_` و `import.meta.env`):

| الملف | الاستخدام |
|---|---|
| `app/api/backend/[...path]/route.ts` | `NEXT_PUBLIC_API_URL` (Server-side) لبناء عنوان الـ Backend في الـ API Proxy |
| `app/api/auth/session/route.ts` | `NEXT_PUBLIC_API_URL` (Server-side) للتحقق من الجلسة عبر `/users/me` |
| `lib/utils.ts` (getFileUrl) | `NEXT_PUBLIC_API_URL` لتحويل مسارات الملفات النسبية إلى عناوين كاملة |
| `app/layout.tsx`, `app/api/auth/session/route.ts` | `NODE_ENV` فقط (مدمج في Next.js، لا يُضبط يدوياً) |

- العميل (Client) يرسل كل الطلبات دائماً إلى `/api/backend/*` (انظر `lib/api/http/http.client.ts`).
- `@vercel/analytics` لا يحتاج أي Environment Variable.
- لا يوجد في الـ Frontend استخدام مباشر لـ Cloudinary أو Analytics خارجية أو أي خدمة أخرى تتطلب متغيرات.
- **النتيجة: المتغير الوحيد المطلوب هو `NEXT_PUBLIC_API_URL`.** لم تُضف أي متغيرات غير مستخدمة.

## 2. تتبع استهلاك NEXT_PUBLIC_API_URL وتحديد القيمة الصحيحة

- الـ Proxy يبني العنوان الهدف هكذا:
  `targetUrl = new URL(backendBase.replace(/\/+$/, '') + '/' + path)`
  حيث `path` هو ما يلي `/api/backend/` (مثال: الطلب `/api/backend/auth/login` → الهدف `backendBase/auth/login`).
- تم فحص الـ Backend المنشور على Render:
  - `GET  https://alula-backend-ahh5.onrender.com/api/users/me` → **401** (المسار موجود)
  - `POST https://alula-backend-ahh5.onrender.com/api/auth/login` → **400** (المسار موجود)
  - نفس المسارات بدون `/api` → **404**
- إذن الـ Backend يخدم مساراته تحت بادئة `/api`، والقيمة الصحيحة:
  `https://alula-backend-ahh5.onrender.com/api`
  (مع `/api`، بدون trailing slash — الكود يحذف الـ trailing slashes احتياطياً).
- هذه القيمة تتوافق أيضاً مع `getFileUrl` التي تحذف `/api` من نهاية القيمة للحصول على أصل الـ Backend عند بناء روابط الملفات، ومع إعادة كتابة مسارات الوسائط في `certificates.service.ts` و `portfolio.service.ts` (`/api/...` → `/api/backend/...`).

## 3. جدول المتغيرات

| المتغير | وظيفته | مطلوب؟ | عبّئ بقيمة مؤكدة؟ | يجب أن تملأه بنفسك؟ | يُضاف في Vercel Preview & Production؟ |
|---|---|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | عنوان الـ Backend على Render (مع `/api`)؛ يستخدمه الـ Server-side API Proxy وroute الـ session و`getFileUrl` | نعم (بدونه: كل استدعاءات API ترجع 500) | نعم — `https://alula-backend-ahh5.onrender.com/api` | لا | نعم — نفس القيمة في Preview و Production |
| `NODE_ENV` | مدمج في Next.js/Vercel تلقائياً (يضبط `secure` على الـ Cookies) | تلقائي | لا يُضبط يدوياً | لا | لا — تديره Vercel تلقائياً |

ملاحظة أمان: `NEXT_PUBLIC_API_URL` يحتوي عنواناً عاماً فقط، لذا كونه `NEXT_PUBLIC_` آمن للظهور في المتصفح. لم تُنقل أي أسرار Backend (DATABASE_URL, JWT_SECRET, مفاتيح Resend أو التشفير) إلى ملفات الـ Frontend.

## 4. الملفات المعدلة

- `.env.local` — تمت تعبئة `NEXT_PUBLIC_API_URL` بالقيمة المؤكدة أعلاه.
- `.env.example` — تم تحديثه بـ placeholder واضح وتعليق يشرح المتغير.
- `.agents/tasks/env-preparation-report.md` — هذا التقرير.
- `next-env.d.ts` — تحديث تلقائي من Next.js 16 أثناء الـ build (لا تغيير يدوي).

## 5. التحقق من Git

- تم التأكد أن `.gitignore` يستثني `.env` و `.env.*` مع السماح بـ `.env.example`، وأن `git check-ignore .env.local` يرجع مطابقة (`.gitignore:11:.env.*`). أي أن `.env.local` **مستثنى من Git** ولن يُرفع إلى المستودع.

## 6. نتيجة الـ Build

- `npm run build` (Next.js 16.5.0, Turbopack): **نجح** — Compile + TypeScript + توليد 44 صفحة بدون أخطاء، وتم تحميل `.env.local`.

## 7. قيم يجب أن تملأها بنفسك

لا يوجد. المتغير الوحيد المطلوب عبّئ بقيمة مؤكدة، ولا توجد أي أسرار أو مفاتيح في الـ Frontend.

## 8. ما يجب فعله في Vercel (خطوة لاحقة، خارج نطاق هذه المهمة)

- إضافة `NEXT_PUBLIC_API_URL=https://alula-backend-ahh5.onrender.com/api` في Environment Variables لكل من Preview و Production (وللـ Development أيضاً إن رغبت). لا يلزم إضافة أي متغير آخر للـ Frontend.
