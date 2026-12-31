# Deployment

How to put F1 Hub online with three free services.

```mermaid
flowchart LR
    visitor[Visitor] --> vercel[Vercel: website]
    vercel -- /api --> render[Render: FastAPI]
    render -- can only read --> neon[(Neon: PostgreSQL)]
    computer[Your computer] -- copies the data --> neon
```

| Service | Runs | Settings |
|---|---|---|
| [Neon](https://neon.com) | The database | None in the project |
| [Render](https://render.com) | The backend | `render.yaml` |
| [Vercel](https://vercel.com) | The website | `frontend/vercel.json` |

Do the steps in this order. First push your newest code to GitHub, because Render and
Vercel read it from there. Never write an address with a password in a file of the project.

## 1. Create the database on Neon

1. Create an account and click **New Project**.
2. Name: `f1-hub`. Region: **Singapore**. Postgres version: **19**, under **Services >
   Postgres database**. The region cannot be changed later.
3. Click **Connect**, turn **Connection pooling** off and copy the address. It starts with
   `postgresql://neondb_owner:`. Treat it like a password.

## 2. Copy your data to Neon

Run all commands of steps 2 and 3 in the same PowerShell window. Your own database is only
read.

```powershell
cd D:\formula1-hub
$pg = "C:\Program Files\PostgreSQL\19\bin"
$neon = Read-Host "Paste the address from Neon"
```

Create a database that sorts names like yours. Neon's own order puts "AFM" before "Adams".

```powershell
& "$pg\psql.exe" -d $neon -c "CREATE DATABASE f1_hub TEMPLATE template0 LOCALE_PROVIDER icu ICU_LOCALE 'en'"
$neon = $neon.Replace("/neondb?", "/f1_hub?")
```

Save your database in a file, and load the file into Neon. The first command asks for the
password of your own PostgreSQL. The second one prints nothing when everything went well.

```powershell
& "$pg\pg_dump.exe" -U postgres -Fc -f "$env:TEMP\f1_hub.dump" f1_hub
& "$pg\pg_restore.exe" --clean --if-exists --single-transaction --no-owner --no-privileges -d $neon "$env:TEMP\f1_hub.dump"
```

## 3. Create the user for the website

This user can read everything and change nothing. The commands also give it a random
password.

```powershell
& "$pg\psql.exe" -d $neon -f backend\migrations\read_only_user.sql
$password = & backend\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(32))"
& "$pg\psql.exe" -d $neon -c "ALTER ROLE f1_hub_reader PASSWORD '$password'"
```

This shows the address for Render. It must start with `postgresql://f1_hub_reader:`.

```powershell
$neon -replace "neondb_owner:[^@]+@", "f1_hub_reader:$password@"
```

## 4. Start the backend on Render

1. Create an account and click **New > Blueprint**. Connect the GitHub repository.
2. Render reads `render.yaml` and asks for `DATABASE_URL`. Paste the address from step 3,
   **not** the one that starts with `neondb_owner`.
3. Click **Deploy Blueprint** and wait until the service is live.
4. Open the address of the service with `/api/v1/health/database` behind it. It must say
   `connected`.

Compare that address with the one in `frontend/vercel.json`. If they differ, write yours
there, then commit and push before step 5. Otherwise the website asks a stranger's server.

## 5. Put the website on Vercel

1. Create an account and import the GitHub repository as a new project.
2. **Root Directory**: click **Edit** and choose `frontend`. The framework must be **Vite**.
3. Click **Deploy**.

## 6. Check it

- An address such as `/drivers/hamilton` opens directly
- The browser console (F12) shows no blocked files on the Analytics and Telemetry pages
- The limit per visitor works. This must show about 120 times 200, then 429, while the
  website still works on a phone with mobile data:

```powershell
curl.exe -s -o NUL -w "%{http_code}\n" "https://YOUR-ADDRESS.vercel.app/api/v1/health?[1-125]" | Group-Object -NoElement
```

## Update the data

Your own database stays the original, and Neon has a copy. After a race:

1. Import the newest results as described in the [README](../README.md#import-f1-data).
2. Run the first and the last block of step 2 again. For the address from Neon, choose the
   database `f1_hub` in the **Connect** window.

The copy replaces everything at once, so visitors see either the old or the new data. The
user for the website keeps its rights. New tables from a migration arrive the same way.

## Good to know

- Each push to `main` updates the website, and the backend when something in `backend`
  changed.
- Render's free server sleeps after 15 minutes without visitors and needs about a minute
  to wake up. Until then the website opens, but says that its data could not be loaded.
- Use one backend process. The limit per visitor and the remembered OpenF1 answers are in
  its memory.
- `FORWARDED_ALLOW_IPS` is `*`, so the backend believes the visitor's address that Vercel
  passes on. Someone who calls Render directly can invent an address and avoid the limit.
  They still can only read.
- To try the built website with the security headers on your own computer, run
  `npm run build` and `npm run preview` in `frontend`, with the backend running.
