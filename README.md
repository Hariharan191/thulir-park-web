# 🌱 Thulir Park — website

Thulir Park is split into three repositories:

| Repo | What |
|---|---|
| [thulir-park-api](https://github.com/Hariharan191/thulir-park-api) | ASP.NET Core (.NET 10) API: Google sign-in, JWT, Excel storage, paging |
| [thulir-park-web](https://github.com/Hariharan191/thulir-park-web) | React website (the games) |
| [thulir-park-android](https://github.com/Hariharan191/thulir-park-android) | Standalone Android app (React + Capacitor), its own copy of the games |

## Games

| Id | Game | Ages | Max score |
|---|---|---|---|
| `count-the-stars` | ⭐ Count the Stars — count the items, tap the number | 3–7 | 100 |
| `colour-splash` | 🎨 Colour Splash — tap the paint pot named | 3–8 | 100 |
| `memory-garden` | 🌷 Memory Garden — flip cards to find pairs | 4–12 | 100 |
| `quick-sums` | ➕ Quick Sums — 60-second sums, gets harder | 6–15 | 300 |
| `word-builder` | 🔤 Word Builder — unscramble the letters | 6–12 | 100 |
| `pattern-train` | 🚂 Pattern Train — what comes next? | 4–10 | 100 |

The API keeps the catalogue (`Domain/Models.cs → GameCatalog`) and rejects unknown games or impossible scores.
To add a game: add it to `GameCatalog` in thulir-park-api, write a component in `src/games/` that calls `onFinish({score, durationSeconds})`, and register it in `src/games/index.js`.

## How sign-in works

```
Browser / Android app                     API                                   Google
──────────────────────                    ───                                   ──────
1. "Sign in with Google" ───────────────────────────────────────────────────────▶ consent
2. ◀──────────────────────────────────────────────────────────────── Google ID token
3. POST /api/auth/google { idToken } ──▶  verify signature, audience, expiry ──▶ Google public keys
                                          upsert user in "Users" sheet
                                          add a row to the "Logins" sheet
4. ◀──────────────────── { accessToken (our JWT), user }
5. Every later call: Authorization: Bearer <JWT>
```

* **Web** uses the official Google button (`@react-oauth/google`).
* **Android** uses native Google sign-in (`@capgo/capacitor-social-login`), because Google blocks its sign-in page inside app WebViews.
* Both send the Google **ID token** to the API; the API never trusts the client's claims, it verifies the token itself.
* Failed sign-ins are recorded in the `Logins` sheet too.
* Emails listed in `Admin:Emails` get the **Admin** role and can see the Admin page (all users + sign-in log).

## 1. Set up Google OAuth (one time)

1. Go to [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials).
2. Configure the **OAuth consent screen** (External, app name, support email; add test users while in Testing).
3. **Create credentials → OAuth client ID → Web application**.
   * Authorised JavaScript origins: `http://localhost:5173` and your real site URL.
   * Copy the client ID (`…apps.googleusercontent.com`). This is the **Web client ID**, used by the web app, the Android app and the API.
4. For the Android app, also create an **Android** OAuth client with package name `com.thulirpark.app` and the SHA-1 of your signing key
   (in thulir-park-android: `cd android && ./gradlew signingReport`). You do not paste this ID anywhere; it only has to exist.

No client secret is needed: the API only verifies ID tokens.

## 3. Run the website

Requires Node.js 24+.

```bash
cp .env.example .env.local    # then put your Web client ID in VITE_GOOGLE_CLIENT_ID
npm install
npm run dev                   # http://localhost:5173
```

## CI/CD

`.github/workflows/ci-cd.yml`: `npm ci`, tests, build on every push and pull request. On `main` it deploys to GitHub Pages when the repo variable `DEPLOY_PAGES` is `true`.

Repository **variables** (Settings → Secrets and variables → Actions → Variables): `VITE_API_URL` (deployed API URL), `VITE_GOOGLE_CLIENT_ID`, `VITE_BASE` (e.g. `/thulir-park-web/` for Pages), `DEPLOY_PAGES`.

The Android app (`thulir-park-android`) has its own copy of the games. When you change a game here, copy the change there too.
