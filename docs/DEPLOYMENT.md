# Deployment

How to put F1 Hub online with free services.

```mermaid
flowchart LR
    visitor[Visitor] --> vercel[Vercel: website]
    vercel -- /api --> render[Render: FastAPI]
    render -- can only read --> neon[(Neon: PostgreSQL)]
    github[GitHub: import every Monday] -- new results --> neon
```

| Service | Runs | Settings |
|---|---|---|
| [Neon](https://neon.com) | The database | None in the project |
| [Render](https://render.com) | The backend | `render.yaml` |
| [Vercel](https://vercel.com) | The website | `frontend/vercel.json` |
| [GitHub](https://github.com) | The weekly import | `.github/workflows/update-data.yml` |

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

GitHub does this by itself. Every Monday at 6:17 UTC (11:47 in India) it runs the import of
the newest season and saves the results directly on Neon. Your computer can be off. The
settings are in `.github/workflows/update-data.yml`.

### Switch it on, once

1. Push the file to GitHub.
2. Copy the address of the database. This command shows nothing, because the address
   contains the password:

```powershell
cd D:\formula1-hub
(Get-Content .env.local | Select-String '^DATABASE_URL_UNPOOLED=').Line.Split('"')[1] | Set-Clipboard
```

3. On GitHub, open the repository, then **Settings > Secrets and variables > Actions > New
   repository secret**. Name: `NEON_DATABASE_URL`. Secret: paste the address.
4. Test it: **Actions > Update F1 data > Run workflow**. A green tick means that it worked.

### Good to know about the update

- If an import fails, the parts that are missing keep their old data. The **Actions** tab shows
  what went wrong, and you can start it again there.
- GitHub pauses the weekly run when nothing was pushed for 60 days, for example in the winter.
  Open **Actions > Update F1 data** and click **Enable workflow**.
- If the password of the Neon database changes, change the secret too.
- Your own database is not updated. Import the newest results there as described in the
  [README](../README.md#import-f1-data).

### Copy your own database to Neon

This is only needed after a migration, or when you imported older seasons again. **Import the
newest results into your own database first**, because the copy replaces everything on Neon.
The address comes from `.env.local`, which Neon's command line tool writes. Without that
file, copy it from the **Connect** window.

```powershell
cd D:\formula1-hub
$pg = "C:\Program Files\PostgreSQL\19\bin"
$neon = (Get-Content .env.local | Select-String '^DATABASE_URL_UNPOOLED=').Line.Split('"')[1]
& "$pg\pg_dump.exe" -U postgres -Fc -f "$env:TEMP\f1_hub.dump" f1_hub
& "$pg\pg_restore.exe" --clean --if-exists --single-transaction --no-owner --no-privileges -d $neon "$env:TEMP\f1_hub.dump"
```

The copy replaces everything at once, so visitors see either the old or the new data. The
user for the website keeps its rights. New tables from a migration arrive the same way.

## Backup

The data exists three times: in your own PostgreSQL, on Neon, and in the file that
`pg_dump` writes. Make a file that you keep after each race and before each migration. It
is less than 1 MB. Store it on another disk or in your cloud storage, not in the project:

```powershell
$pg = "C:\Program Files\PostgreSQL\19\bin"
& "$pg\pg_dump.exe" -U postgres -Fc -f "$HOME\Documents\f1_hub_$(Get-Date -Format yyyy-MM-dd).dump" f1_hub
```

A backup only helps if it can be read again. This loads a file into a new database, so
nothing is overwritten. Write the name of your file at the end:

```powershell
& "$pg\createdb.exe" -U postgres f1_hub_restored
& "$pg\pg_restore.exe" -U postgres -d f1_hub_restored "$HOME\Documents\f1_hub_2026-12-31.dump"
```

To use it, change the name of the database in `.env`. If every copy is lost, the import in
the [README](../README.md#import-f1-data) brings all data back in about an hour and a half.

## Good to know

- `.env` has the address of your own database, and `.env.local` the addresses on Neon. Both
  stay on your computer. `neon.ts` makes sure that `neon deploy` only writes to `.env.local`.
- If the website shows no data, open `/api/v1/health/database` first. `503` means that the
  backend runs but cannot reach Neon, so check `DATABASE_URL` on Render.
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
