# تقرير جاهزية النشر على Vercel — AlUla Beauty Home Frontend

**الخلاصة (Summary):** المشروع جاهز للنشر على Vercel من ناحية البنية التقنية: البناء (`npm run build`) ينجح بالكامل، الاختبارات (9 اختبارات) تنجح، نمط الاتصال مع الـ Backend عبر BFF Proxy سليم ومصمم بشكل صحيح للسيرفرلس، ولا توجد إعدادات تكسر الـ Build. لكن توجد **3 إصلاحات إلزامية قبل النشر**: فرع `production` غير مرفوع إلى GitHub (لا يوجد `origin/production` على الإطلاق)، وجود **ملفي lockfile متنافرين** (`package-lock.json` + `pnpm-lock.yaml`) مما قد يجعل Vercel يختار pnpm ويبني ببيئة غير المُتحقق منها، وضرورة ضبط `NEXT_PUBLIC_API_URL` في إعدادات Vercel لجميع البيئات. الحكم النهائي: **READY WITH FIXES**.

---

## Repository & Branch

- المستودع: `https://github.com/Odai-Abd/al-ula-beauty-home.git` (origin).
- الفرع الحالي: `production`.
- آخر Commit: `5ca31c4 (HEAD -> production, fix3-2) "update"`، يليه `2156296 (fix3) "last-update"`، و `0467b0e` (merge لـ PR #29 على main).
- **ملاحظة جوهرية:** لا يوجد `remotes/origin/production` — الفرع `production` **غير مرفوع إلى GitHub إطلاقاً**. `origin/main` متأخر عن الفرع المحلي. Vercel ينشر من فرع على الـ remote، لذا يجب رفع الفرع أولاً.
- التغييرات غير الملتزم بها: ملف واحد فقط `next-env.d.ts` (فرق أسطر LF/CRLF ومسارات types ناتج عن تشغيل `next build` مقابل `next dev` — تغيير آمن ومولّد). لا توجد ملفات untracked خارج `.gitignore` (مثل `.next/` و `.env.local` مستثناة بشكل صحيح).

## Framework & Runtime

- Framework: **Next.js 16.4.3** (مثبّت في `package.json` و lockfiles) مع App Router و Turbopack — بنية `app/` كاملة.
- React 19 / React DOM 19، TypeScript 5.7.3، Tailwind CSS 4 (عبر `@tailwindcss/postcss`).
- Node المطلوب: لا يوجد حقل `engines` في `package.json` ولا `.nvmrc`، لكن Next 16 يتطلب **Node >= 20.9.0** (من `pnpm-lock.yaml` engines). Node الافتراضي على Vercel (22.x) يفي بالشرط.
- Node المحلي: v24.16.0. **انحراف محلي فقط:** نسخة `next` المثبتة في `node_modules` هي 16.5.0 بينما `package.json` و lockfiles يشيران إلى 16.4.3 — لن يؤثر على Vercel لأن التثبيت هناك يتم من الـ lockfile.
- ملاحظة Next 16: ملف `proxy.ts` في جذر المشروع هو الاسم الجديد لـ `middleware.ts`، والبناء تعرّف عليه ("Proxy (Middleware)" في مخرجات البناء) — سليم.

## Build / Lint / Tests

- **`npm run build`: نجح** — "Compiled successfully"، TypeScript نجح، وتم توليد 44 صفحة. جميع الصفحات Static ما عدا `/api/auth/session` و `/api/backend/[...path]` و `/providers/[id]` (Dynamic).
- **Lint: غير موجود** — لا يوجد سكربت `lint` ولا إعداد ESLint. (Next 16 أزال ESLint المدمج افتراضياً — غير مانع للنشر).
- **الاختبارات:** 3 ملفات في `tests/` (`pagination`, `email-verification`, `booking-error-handling`) بصيغة `node:test`. شُغّلت عبر `node --experimental-strip-types --test`: **9/9 اختبارات تنجح**. لا يوجد سكربت `test` في `package.json`؛ ينبغي إضافة سكربت للتوثيق لكنه ليس شرطاً للنشر.

## API Connectivity

- البنية: **BFF (Backend-for-Frontend) Proxy** — العميل يستدعي `/api/backend/*` دائماً (`lib/api/http/http.client.ts`: `const API_URL = '/api/backend'`)، والـ Route Handler في `app/api/backend/[...path]/route.ts` يعيد توجيه الطلب إلى `NEXT_PUBLIC_API_URL`.
- `NEXT_PUBLIC_API_URL` يُقرأ **في وقت التشغيل فقط** داخل Route Handlers (server-side) — لم يُعثر على أي استخدام له في كود العميل، لذا هو فعلياً متغير سيرفر رغم بادئة NEXT_PUBLIC. تغييره في Vercel لا يتطلب rebuild.
- التوافق مع Render:
  - الـ trailing slashes تُزال من الـ base URL (`replace(/\/+$/, '')`) قبل بناء الهدف — جيد.
  - **Streaming:** تمرير `request.body` مع `duplex: 'half'` يعمل على Node Runtime (الافتراضي لـ Route Handlers على Vercel) — سليم.
  - `redirect: 'manual'` — لا يُتبع أي redirect من الـ backend، وهذا هو المطلوب للـ proxy.
  - الاستجابات تُمرّر كـ stream مع `Cache-Control: no-store` — سليم للسيرفرلس.
  - عند فشل الـ backend: 502 مع رسالة عامة — سلوك معقول.
- السكربتات (services في `lib/api/services/`) تستخدم `httpClient` فقط؛ لا استدعاءات مباشرة للـ backend من المتصفح.

## Authentication & Cookies

- كوكي الجلسة `auth-token`:
  - `httpOnly: true`، `secure: NODE_ENV === 'production'`، `sameSite: 'lax'`، `path: '/'`، مع `maxAge` محسوب من `exp` داخل الـ JWT payload (route.ts).
  - الـ token **لا يُخزن في المتصفح** — يُقرأ من الكوكي على السيرفر ويُحوّل إلى `Authorization: Bearer` — نمط BFF صحيح.
- التحقق من الجلسة: `app/api/auth/session/route.ts` يستدعي `${API}/users/me` بالـ token، ويحذف الكوكي عند 401، مع `Cache-Control: no-store`.
- حماية الصفحات: `proxy.ts` يوجّه الزوار بدون كوكي إلى `/login` لمسارات `/profile`، `/bookings`، `/provider`، `/admin` — وهو "optimistic check" فقط (التعليق في الكود يوضح أن NestJS يتحقق من كل طلب).
- CSRF: فحص `origin` على POST/PUT/PATCH/DELETE في الـ proxy وعلى DELETE في جلسة `session` — جيد.
- انتهاء الجلسة: `responseInterceptor` (lib/api/http/interceptor.ts) يبث حدث `auth:session-expired` عند 401 خارج مسارات `/auth/*`، و`AuthContext` يستمع له ويحوّل إلى `/login`.
- ملاحظة: `auth-user` كوكي legacy يُحذف دائماً (expiry 0) — نظيف.

## Environment Variables (Names Only)

المتغير الوحيد المطلوب في **Local و Preview و Production**:

- `NEXT_PUBLIC_API_URL` (قيمة رابط الـ API المنشور على Render مع بادئة `/api`)

لا توجد أي متغيرات أخرى مستخدمة في الكود (لا مفاتيح Cloudinary ولا أي secrets). لا تُقرأ أي قيم في هذا التقرير.

## Vercel Configuration

- **لا يوجد `vercel.json`** ولا ملفات `.vercel` ملتزم بها (`.vercel/` مستثنى في `.gitignore`).
- `@vercel/analytics` مثبّت ومفعّل في `app/layout.tsx` داخل `NODE_ENV === 'production'` — جاهز.
- `next.config.mjs`: `images.unoptimized: true` (لا حاجة لضبط `remotePatterns` — لا خطر من فشل تحميل صور خارجية عبر Image Optimization)، و redirect واحد: `/terms` → `/terms.pdf` (الملف موجود في `public/`). لا rewrites ولا CORS config في المشروع (CORS غير مطلوب لأن كل الاتصالات same-origin عبر الـ proxy).
- اكتشاف تلقائي: Vercel سيتعرف على Next.js بدون أي إعداد إضافي.

## Security & Dependencies

- **`npm audit`: 12 ثغرة (1 critical، 4 high، 7 moderate)** — جميعها في dependencies متعدية:
  - `cross-spawn` (critical — command injection على Windows) — dev-chain transitive.
  - `qs` (high — DoS)، `systeminformation` (high — path traversal / prototype pollution / command injection)، `zod < 4.6.6` (high — memory exhaustion).
- لم يُنفّذ `npm audit fix` (خارج النطاق). جميع الإصلاحات متاحة عبر `npm audit fix` بدون force، وتحديث الـ lockfile يجب أن يكون في commit مستقل قبل النشر.
- لا توجد كتابات على نظام الملفات في كود التطبيق، ولا URLs صلبة إلى localhost في مسارات الإنتاج (الـ fallback `http://localhost` في `http.client.ts:24` يُستخدم فقط كـ base لتحويل مسار نسبي إلى URL على السيرفر ولا يظهر في المتصفح — لكن يُستحسن استبداله بـ `process.env`-safe origin مستقبلاً).

## Production Risks

1. **الفرع غير مرفوع:** لا يمكن لـ Vercel النشر من فرع `production` لأنه غير موجود على الـ remote.
2. **Lockfiles مزدوجة:** وجود `package-lock.json` (npm) و `pnpm-lock.yaml` (v9) معاً في git قد يجعل Vercel يختار pnpm — والنسخة المُتحقق منها محلياً (بناء ناجح) مبنيّة بـ npm. خطر عدم تطابق البيئة.
3. **متغير البيئة:** بدون `NEXT_PUBLIC_API_URL` في Vercel، كل نداءات API سترجع 500 ("Backend API is not configured"). الـ Build نفسه سينجح بدون المتغير (لا يُستخدم وقت البناء)، لذا الفشل سيظهر في Runtime فقط.
4. **CORS من جهة الـ Backend:** بما أن الـ proxy يستدعي الـ backend من السيرفر (server-to-server)، لا يتأثر بـ CORS، لكن يجب أن يسمح الـ Backend على Render بطلبات السيرفر — لا تغيير مطلوب غالباً لأن الطلب ليس من متصفح.
5. انحراف نسخة `next` المحلية (16.5.0 مقابل 16.4.3 في الـ lockfile) — يجب تثبيت نظيف على Vercel (سيحدث تلقائياً من الـ lockfile).
6. الثغرات الموصوفة أعلاه — معظمها في أدوات dev/transitive وخطرها على الـ runtime محدود، لكن يجب معالجتها.
7. `tsconfig.tsbuildinfo` و `next-env.d.ts` شبه دائمي التغيّر — يُفضل إضافة الأول إلى `.gitignore`.

## Required Fixes (قبل النشر)

1. رفع فرع `production` إلى GitHub (`git push -u origin production`) وتحديد فرع الإنتاج في Vercel عليه.
2. حذف أحد الـ lockfiles (يُنصح بالبقاء على `package-lock.json` لأن البناء المُتحقق منه تم بـ npm، وحذف `pnpm-lock.yaml` و `pnpm-workspace.yaml`) — أو اعتماد pnpm بشكل كامل ومتعمّد.
3. إضافة `NEXT_PUBLIC_API_URL` في Vercel لبيئات Production و Preview (ولا ننسى Development/Local يستخدم `.env.local` الموجود).
4. تشغيل `npm audit fix` في commit مستقل ومراجعة الـ diff (خارج نطاق هذا التقرير — لم يُنفّذ).
5. (اختياري) إضافة `"engines": { "node": ">=20.9.0" }` و سكربت `test` و `lint` إلى `package.json`، و `npm install` نظيف لتوحيد `node_modules` مع الـ lockfile.

## Final Verdict: **READY WITH FIXES**

البنية التقنية سليمة وجاهزة: بناء ناجح، اختبارات ناجحة، نمط BFF للأصالة والمصادقة مصمّم بشكل صحيح للسيرفرلس على Vercel. الموانع ليست في الكود بل في إدارة الإصدار (رفع الفرع)، توحيد الـ lockfile، وضبط متغير البيئة — جميعها إجراءات إعداد لا تتطلب تعديل الكود.

---

*تاريخ التدقيق: 2025 — قراءة فقط؛ لم يُعدّل أي ملف كود، لم يُنفّذ deploy أو push، ولم تُعرض أي قيم بيئة.*
