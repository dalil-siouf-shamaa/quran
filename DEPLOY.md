# النشر — «بيان»

التطبيق منشور على **Cloudflare Pages**، والمشروع متصل بمستودع GitHub
`dalil-siouf-shamaa/quran` فرع `main`.

- اللينك: https://bayan-moshaf.pages.dev
- المشروع في لوحة Cloudflare: Workers & Pages ← `bayan-moshaf`

## النشر العادي (تلقائي)

أي تعديل يتعمل commit على فرع `main` بيتبني وينشر لوحده في أقل من دقيقة،
من غير أي حد نشر يومي. مفيش أمر تتشغله.

```bash
git add -A
git commit -m "وصف التعديل"
git push origin main
```

## نشر يدوي بأمر واحد (اختياري)

لو عايز ترفع الملفات اللي في جهازك على طول من غير GitHub:

```bash
npx wrangler login                 # مرة واحدة بس
npx wrangler pages deploy . --project-name=bayan-moshaf
```

- الأمر بيتشغل من جوه مجلد الموقع (اللي فيه `index.html`).
- `wrangler login` بيفتح المتصفح عشان تسجّل دخول بحسابك في Cloudflare.
- لو الملفات كبيرة أو النشر من سيرفر، استخدم توكن:
  `CLOUDFLARE_API_TOKEN=... npx wrangler pages deploy . --project-name=bayan-moshaf`

## إعدادات المشروع

| الإعداد | القيمة |
| --- | --- |
| Framework preset | None |
| Build command | (فاضي) |
| Build output directory | `/` |
| Production branch | `main` |
| Node version | غير مطلوب — الموقع ملفات ثابتة |

## ملاحظات

- الملفات كلها ثابتة (HTML/CSS/JS + JSON + خطوط + صور). مفيش build step.
- الكاش بيتدار من `sw.js`: غيّر `CACHE` (مثال `quran-v36`) مع أي تعديل مهم
  عشان المستخدمين ياخدوا النسخة الجديدة.
- الفيديوهات (لما تتضاف) هتتحط في مجلد `videos/` وتتنشر مع نفس الموقع.
- Vercel لسه شغال على نفس الكود لحد ما نتأكد إن Cloudflare تمام، وبعدها يتقفل.
