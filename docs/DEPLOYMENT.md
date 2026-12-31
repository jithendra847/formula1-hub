# Deployment

What is needed to put F1 Hub online. No host is chosen yet, so this list has only the
parts that are the same everywhere.

## 1. The database user for the website

The website needs its own PostgreSQL user that can only read. Do this once, after the
migrations:

1. In pgAdmin, open the Query Tool of the `f1_hub` database as the user who runs the
   migrations.
2. Open `backend/migrations/read_only_user.sql` and run it. This creates `f1_hub_reader`.
3. Right-click **Login/Group Roles > f1_hub_reader**, then **Properties > Definition**, and
   set a long, random password. Without a password this user cannot log in.

Give the owner of the database a long, random password too. The two are never the same.

| Who | PostgreSQL user |
|---|---|
| The website | `f1_hub_reader` |
| Import and migrations | The owner of the tables |

## 2. Settings of the backend

Set these as environment variables on the server. They come before the values in `.env`.

| Setting | Value on the server |
|---|---|
| `DATABASE_URL` | The address of the database with `f1_hub_reader` |
| `CORS_ORIGINS` | `[]`, because the website and the API share one address |
| `FORWARDED_ALLOW_IPS` | The address of the web server in front of the backend |

The import and the migrations run as a separate job, with the owner in `DATABASE_URL`.

`FORWARDED_ALLOW_IPS` matters for the limit per visitor. The web server passes on who
the visitor is, and the backend believes this only from the address in this setting.
Without it, all visitors look like one and share one limit. `*` is safe only when nobody
can reach the backend directly.

## 3. Start the backend

```
python -m uvicorn app.main:app --port 8000
```

Use one process. The limit per visitor and the remembered OpenF1 answers are in its memory.

## 4. The website

`npm run build` writes the website to `frontend/dist`. The web server must:

- Use HTTPS, and send visitors from `http` to `https`
- Send `/api` to the backend, so that both have the same address
- Answer every other unknown address with `index.html`, because React Router reads it
- Send the headers in `securityHeaders` of `frontend/vite.config.ts`

To try the built website with these headers on your own computer, with the backend
running, open http://localhost:4173 after:

```powershell
npm run build
npm run preview
```

## 5. Check it

- `https://<address>/api/v1/health/database` says `connected`
- An address such as `/drivers/hamilton` opens directly
- The browser console (F12) shows no blocked files on the Analytics and Telemetry pages
- 121 quick requests from one computer end with status 429, and a phone on mobile data
  still gets answers
