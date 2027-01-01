# Vibes 2.0 registration

| Folder | What it is | Address |
| --- | --- | --- |
| `web/` | Public site and forms (Next.js) | http://localhost:3001 |
| `server/` | API (Node.js, Express) and admin panel | http://localhost:4000/admin/ |
| `server/db/schema.sql` | PostgreSQL tables | |

- `/register`: the public registration form.
- `/spot`: spot registration for the desk at the venue. The site does not link to it, so share the link or a QR code there. It has no password: entries are only marked "Spot".

## First-time setup

You need Node.js 20.12 or newer and a running PostgreSQL.

1. Copy `server/.env.example` to `server/.env` and put your PostgreSQL password in `DATABASE_URL`.
2. In `server/`:
   ```powershell
   npm install
   npm run db:setup
   npm run admin:create -- you@example.com "Your Name"
   ```
   `db:setup` creates the `vibes` database and its tables. `admin:create` asks for a password; run it again with the same email to reset it.
3. In `web/`: `npm install`

## Running it

Use two terminals: `npm run dev` in `server/`, and `npm run dev` in `web/`.

## Tests

The tests wipe the registrations in the database they use, so they only accept one whose name ends in `_test`. In `server/`:

```powershell
$env:TEST_DATABASE_URL = "postgres://postgres:YOUR_PASSWORD@localhost:5432/vibes_test"; npm test
```

Load test: sends 20,000 registrations, takes about a minute, and also wipes the `_test` database it is given:

```powershell
$env:TEST_DATABASE_URL = "postgres://postgres:YOUR_PASSWORD@localhost:5432/vibes_load_test"; npm run test:load
```

## Changing things

- Words, videos, questions: `web/lib/content.js`
- Form rules: `web/lib/registration.js` **and** `server/src/validate.js`
- Districts: `web/lib/registration.js`, `server/admin/app.js` and the `districts` table

## API

| Method and path | Purpose |
| --- | --- |
| `POST /api/registrations` | Save a registration (public) |
| `GET /api/health` | Is the server and database up? |
| `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me` | Admin session |
| `GET /api/admin/stats` | Counts by status |
| `GET /api/admin/registrations` | List. `q status source district gender from to sort order page pageSize` |
| `GET /api/admin/registrations/export.csv` | The same list as a CSV file |
| `GET /api/admin/registrations/:id` | One registration and its status history |
| `PATCH /api/admin/registrations/:id/status` | Change status: `{ "status": "checked_in", "note": "" }` |

Statuses: `pending`, `confirmed`, `checked_in`, `cancelled`.

## Going live

**On one Ubuntu VPS, follow [deploy/README.md](deploy/README.md): a script does all of this.** Anywhere else:

- Serve both over HTTPS.
- Server: `NODE_ENV=production`, `WEB_ORIGIN` = the public site's address, `TRUST_PROXY` = the number of proxies in front (usually 1). Without the right `TRUST_PROXY`, all visitors share one rate limit.
- Web: set `NEXT_PUBLIC_API_URL` to the API's address **before** `npm run build`, then `npm start`.
- Run both under something that restarts them after a crash or reboot (your host's service, PM2, Docker).
- Run the load test on the real host before opening registration.
- Back up the database every day, and try restoring it once: it holds people's phone numbers and emails.
