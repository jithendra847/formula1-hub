# F1 Hub

A Formula 1 platform for exploring seasons, races, drivers, constructors and
circuits, with analytics built on real data.

**Website: https://formula1-hub.vercel.app** (the first visit can take a minute, because the
free server sleeps when nobody uses it)

## What you can do

- See every season, race, driver, team and circuit from 1950 to 2026
- See the map of all 78 circuits, as they were in the year of each race
- Follow the current season, with a countdown to the next race
- Compare two drivers or two teams of any era
- Explore charts of every championship, all champions and records, and how racing changed
- Compare lap times and tyres, and read the race control messages, since 2023
- Search and filter everything, on a phone or a computer

The project is finished, except for the limits in the
[acceptance report](docs/ACCEPTANCE.md). Ideas for later are in
[Future improvements](docs/ROADMAP.md#future-improvements).

## Technology

| Part | Tools |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Apache ECharts |
| Backend | Python 3.14, FastAPI, SQLAlchemy, Alembic, Pydantic, psycopg 3 |
| Database | PostgreSQL 19 |
| F1 data | [Jolpica F1](https://github.com/jolpica/jolpica-f1), [OpenF1](https://openf1.org), texts and photos from Wikipedia |

## Setup (Windows PowerShell)

You need Python 3.14, Node.js 24 and PostgreSQL 19, with an empty database
named `f1_hub` (create it in pgAdmin).

1. Copy the settings template, then put your PostgreSQL password in `.env`:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Install the backend and create the tables:

   ```powershell
   cd backend
   python -m venv .venv
   .venv\Scripts\python.exe -m pip install -r requirements-dev.txt
   .venv\Scripts\python.exe -m alembic upgrade head
   ```

3. Install the frontend:

   ```powershell
   cd ..\frontend
   npm install
   ```

## Import F1 data

From `backend`. This copies every season from Jolpica. It takes about an hour and a half,
because the provider limits how fast it can be read:

```powershell
.venv\Scripts\python.exe -m app.importer --from 1950 --to 2026
```

Update only the newest season and the schedule, for example after a race:

```powershell
.venv\Scripts\python.exe -m app.importer
```

Both are safe to repeat. If an import stops, finished seasons are kept. Continue
with the kind of data and the season that failed, for example:

```powershell
.venv\Scripts\python.exe -m app.importer --from 2015 --to 2026 --only pit-stops
```

The kinds are `results`, `sprints`, `qualifying`, `standings`, `pit-stops` and
`schedule`. The schedule has the session times of this year and the next one. It
comes from OpenF1 and takes a few seconds:

```powershell
.venv\Scripts\python.exe -m app.importer --only schedule
```

### Update automatically

GitHub updates the database of the live website every Monday, see
[Deployment](docs/DEPLOYMENT.md#update-the-data).

Your own computer can do the same for your own database (optional). Run this once, from
`backend`, to update the newest season every Monday at 9:00.
PostgreSQL must be running at that time:

```powershell
$action = New-ScheduledTaskAction -Execute "$PWD\.venv\Scripts\python.exe" -Argument "-m app.importer" -WorkingDirectory "$PWD"
$trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At 9am
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable
Register-ScheduledTask -TaskName "F1 Hub import" -Action $action -Trigger $trigger -Settings $settings
```

To remove it again:

```powershell
Unregister-ScheduledTask -TaskName "F1 Hub import"
```

## Run

Backend, from `backend` (API docs at http://localhost:8000/docs):

```powershell
.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Frontend, from `frontend` (opens at http://localhost:5173):

```powershell
npm run dev
```

The website sends its data requests to port 8000, so no other project may use that
port. If http://localhost:8000/docs does not say "F1 Hub API", stop the other
project and start the F1 Hub backend again.

## Test

From `backend`. PostgreSQL must be running: the tests create a temporary
`f1_hub_test` database and delete it afterwards.

```powershell
.venv\Scripts\python.exe -m pytest
```

From `frontend`:

```powershell
npm test
npm run lint
npm run build
```

## Documentation

- [Project status](docs/PROJECT_STATUS.md): where development stands
- [Roadmap](docs/ROADMAP.md): stages and acceptance criteria
- [Architecture](docs/ARCHITECTURE.md): how the parts fit together
- [Database](docs/DATABASE.md): tables, rules and migrations
- [API](docs/API.md): endpoints
- [Deployment](docs/DEPLOYMENT.md): how to put it online
- [Decisions](docs/DECISIONS.md): why things are built this way
- [Acceptance report](docs/ACCEPTANCE.md): every requirement and its state

## Data and licence

Jolpica F1 and OpenF1 data is licensed CC BY-NC-SA 4.0, for non-commercial use. The circuit
maps are based on [f1-circuits-svg](https://github.com/julesr0y/f1-circuits-svg), licensed
CC BY 4.0. Introductions and driver photos are loaded from Wikipedia, with the credit next
to each one.
F1 Hub is an independent fan project and is not affiliated with Formula 1.
