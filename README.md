# GroupPass

Mobile-first Telegram Mini App front-end for selling group and channel subscription access using **Telegram Stars (XTR)**.

Built with React, TypeScript, Vite, and Tailwind CSS as a purely static front-end (`dist/`) ready for GitHub Pages subpath deployment.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. When opened outside Telegram, **Preview mode** activates automatically with a simulated Telegram user (`Alex Morgan`), light/dark theme toggle, and an Admin/Member role switcher. Inside real Telegram, `DevRoleSwitch` is hidden and the role is derived from `initDataUnsafe.user.id`.

## Production Build & GitHub Pages Deploy

```bash
npm run build
```

`vite.config.ts` sets `base: './'`, so the static output in `dist/` works from any subpath (such as `https://<username>.github.io/<repo>/`).

To deploy `dist/` to GitHub Pages:
1. Run `npm run build`.
2. Publish the `dist/` directory to your `gh-pages` branch (or configure GitHub Actions with `actions/upload-pages-artifact` pointing at `./dist`).
3. Configure your bot's Mini App URL in `@BotFather` to point to your deployed GitHub Pages URL.

## Customizing App Name & Bot Username

Update the constants in `src/config.ts`:

- `APP_NAME` — Product title displayed in headers
- `BOT_USERNAME` — Your Telegram bot handle (without `@`)
- `SUPPORT_URL` / `TERMS_URL` — Links shown in Admin Settings
- `PLATFORM_FEE_PERCENT` — Fee percentage displayed in payment info
- `MOCK_ADMIN_IDS` — Telegram numeric user IDs granted Admin view inside Telegram

Remember to also update `<title>` and meta tags in `index.html` and `metadata.json` if you rename the app.

## Switching from Mock Data to a Real Backend API

All network calls are isolated in `src/services/api.ts`:

1. Set `USE_MOCK = false` and `API_BASE_URL = 'https://your-api.example.com/v1'` in `src/config.ts`.
2. Implement the corresponding REST endpoints on your backend and verify Telegram's `initData` signature server-side (passing `window.Telegram.WebApp.initData` in an `Authorization` header inside `realApiRequest` in `src/services/api.ts`).
3. When `USE_MOCK = true`, all mutations persist locally in `localStorage` and can be cleared via `resetDemoData()` or **Settings → Reset demo data**.
