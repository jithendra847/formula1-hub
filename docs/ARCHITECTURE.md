# Architecture

## Overview

```mermaid
flowchart LR
    Browser["React frontend"] -->|"HTTP + JSON"| API["FastAPI backend"]
    API --> DB[("PostgreSQL")]
    API --> Jolpica["Jolpica F1 API"]
    API --> OpenF1["OpenF1 API"]
```

There are two kinds of F1 endpoint today: those that read from PostgreSQL, and
older ones that forward the request to a provider. The goal is that pages read
from PostgreSQL, and only an import job calls the providers.

Online, Vercel serves the website and forwards `/api` to FastAPI on Render, which reads
from PostgreSQL on Neon. GitHub runs the importer every Monday. See [Deployment](DEPLOYMENT.md).

## Backend (`backend/`)

| Folder or file | Responsibility |
|---|---|
| `app/main.py` | Creates the FastAPI app, connects the parts and adds security headers |
| `app/api/v1/routes/` | Receives requests and returns responses. No queries here |
| `app/api/v1/parameters.py` | Rules for request values, such as page size and years |
| `app/services/` | Application logic and database queries, one file per topic |
| `app/core/config.py` | Settings, read from `.env` in the project root |
| `app/core/database.py` | The connection to PostgreSQL |
| `app/core/session.py` | Gives each request its own database session |
| `app/core/errors.py` | Turns errors into safe API responses |
| `app/core/limits.py` | Counts the requests of each visitor, and refuses too many |
| `app/models/` | Database tables, as SQLAlchemy classes |
| `app/schemas/` | Shape of the data the API accepts and returns (Pydantic) |
| `app/providers/` | Clients for the external F1 APIs |
| `app/importer/` | Copies F1 history from Jolpica into PostgreSQL |
| `migrations/` | Step-by-step history of database changes (Alembic) |
| `tests/` | Automated tests |

### How a database request works

Example: `GET /api/v1/drivers?search=hamil`

```mermaid
sequenceDiagram
    participant Client
    participant Route as routes/drivers.py
    participant Service as services/driver_service.py
    participant PG as PostgreSQL
    Client->>Route: GET /drivers?search=hamil
    Route->>Route: check the values, get a session
    Route->>Service: list_drivers(session, ...)
    Service->>PG: count matches, then load one page
    PG-->>Service: rows
    Service-->>Route: Driver objects
    Route-->>Client: JSON shaped by DriverRead
```

- **Route:** knows about HTTP. It checks input and chooses the response shape.
- **Service:** knows about F1 data. It builds the query and can be reused by any
  route.
- **Schema:** decides which fields leave the API (`DriverRead`). `DriverCreate` has the
  fields that the importer saves, and `DriverRead` adds the id.
- **Dependency injection:** the route declares `database_session: DatabaseSession`
  and FastAPI supplies it. Tests use the same mechanism to supply a test session.
- **Session:** one unit of work with the database. Closing it undoes anything
  that was not committed.
- **Errors:** a service raises `NotFoundError`, and `core/errors.py` turns it
  into a 404. The same file handles provider and database failures. Details go
  to the log, never to the user.
- **`joinedload`:** loads a race's season and circuit in the same query. Without
  it, a list of 20 races would send 40 extra queries (the "N+1 problem").
- **`def` or `async def`:** routes that use the database are plain `def`, because
  the database driver blocks while it waits. FastAPI then runs them in a worker
  thread. Routes that call external APIs with `httpx` are `async def`.

### How an OpenF1 request works

The Race Control page does not use the database. Example:
`GET /api/v1/openf1/sessions/11436/results`

1. The route in `routes/openf1_data.py` calls `OpenF1Client.get_results()`.
2. The client returns the answer of the last ten minutes if it has one. Otherwise it
   asks OpenF1, and tries once more if OpenF1 is busy.
3. `OpenF1Result` in `schemas/openf1.py` checks the answer and drops other fields.

There is no service, because there is nothing to calculate or query.

## Frontend (`frontend/src/`)

```mermaid
flowchart LR
    Page["SeasonPage.tsx"] --> Hook["seasonQueries.ts<br/>one hook per request"]
    Hook --> Api["services/api.ts<br/>useData()"]
    Api --> FastAPI
```

| Folder or file | Responsibility |
|---|---|
| `main.tsx`, `App.tsx` | Start the app |
| `app/router.tsx` | Maps URLs to pages |
| `services/api.ts` | `useData()` loads data and `usePage()` one page of a long list. `useCircuitMap()` loads the drawing of a circuit |
| `services/wikipedia.ts` | `useIntroduction()` and `usePhoto()` load a text or a photo directly from Wikipedia. Everything else comes from our own API |
| `types/f1.ts`, `types/openf1.ts` | The shapes of the data that is loaded |
| `services/filterQueries.ts` | The nationalities and countries for the filters of the lists |
| `utils/format.ts` | Turns names, dates and positions into text |
| `utils/useChangeAddress.ts` | Changes the search, filter or order in the address of a list |
| `utils/usePageTitle.ts` | Sets the name of the page in the browser tab |
| `utils/isSameWeekend.ts` | Connects a race with its OpenF1 sessions |
| `components/` | Parts shared by pages: header, facts, tabs, search, filters, name list, table style, messages, layout. `About` is the text from Wikipedia, `Explained` a short explanation for beginners. `Loading` shows grey bars, `LoadError` and `LoadErrorPage` have the "Try again" button, and `ProblemPage` is for unknown and broken pages |
| `features/home/` | Homepage: championship panel, latest race and standings, and what Formula 1 is |
| `features/seasons/` | Season page: header, calendar and standings. `seasonText.ts` tells how the season was won |
| `features/races/` | Race page: results, qualifying, sprint and pit stops |
| `features/drivers/` | Driver list with search, and a profile with a photo for each driver |
| `features/teams/` | The same for constructors, which the website calls teams, with their drivers |
| `features/circuits/` | Circuit list with search, and the map, races and winners of each circuit. `CircuitShape` is the small drawing for lists, `CircuitMap` the large one, and `findLayout.ts` chooses the layout of a year |
| `features/history/` | The story of Formula 1, all champions, the driver and team records, and the trends since 1950 |
| `features/compare/` | Two drivers or two teams next to each other. `Choice.tsx` chooses them, `Comparison.tsx` shows them |
| `features/analytics/` | Season charts. `charts.ts` turns the numbers into chart settings |
| `features/sessions/` | Choosing a session since 2023. Shared by the next two |
| `features/race-control/` | Result and race control messages of a session |
| `features/telemetry/` | Lap times of two drivers, fastest laps and tyres of a session |
| `features/search/` | Results of the search box in the menu (`components/layout/MenuSearch.tsx`) |
| `features/profile/` | Totals and season table, shared by both profiles. The comparison uses the totals too |
| `test/renderPage.tsx` | Opens an address of the website with a fake API, for tests |
| `index.css` | Colours, fonts and shared styles |

Each section has its own folder in `features/`, with its pages and one `...Queries.ts`
file. TanStack Query remembers answers for five minutes under their address, so two parts
of a page can ask for the same data and only one request is sent.

### How a circuit map is made

1. `tools/build_circuit_maps.py` runs once, on our own computer. It writes
   `public/circuit-maps/monza-7.json` and the others: the shape, and when known the start
   line and the DRS zones. It also writes `features/circuits/layouts.json`, which says in
   which years each layout was used. It only needs Python, no packages.
2. `findLayout.ts` finds the layout of a circuit in a year.
3. `CircuitShape` or `CircuitMap` loads that file and draws it as SVG.

A new circuit or a new year needs one more run of the script. See decision 59.

### How a chart is made

1. `analytics_service.py` loads the results of a season and counts with simple loops.
2. `charts.ts` has one function per chart. It returns a plain object with the lines or
   bars, which is easy to test. `components/chartStyle.ts` has the shared colours.
3. `components/Chart.tsx` gives that object to ECharts, which draws it.

The Telemetry page works the same way, with `laps.ts`. The comparison and the trends of the
History page both show lines over the years, so they share `components/yearChart.ts`.

ECharts is only loaded when someone opens a page or tab with charts, because the chart
library is larger than the rest of the website.

## How F1 data enters the database

The importer is a command, not part of the website. It runs with
`python -m app.importer`.

```mermaid
flowchart LR
    Jolpica["Jolpica API"] --> Client["providers/jolpica.py<br/>reads all pages, waits, retries"]
    Client --> Normalise["importer/normalise.py<br/>text to numbers and dates"]
    Normalise --> Saving["importer/saving.py<br/>writes the rows"]
    Saving --> DB[("PostgreSQL")]
```

| File in `app/importer/` | Responsibility |
|---|---|
| `__main__.py` | Reads the command's options |
| `service.py` | Goes through the seasons and logs how it went |
| `datasets.py` | One function per kind of data: fetch, turn into rows, save |
| `normalise.py` | Turns the provider's text into numbers, dates and times |
| `saving.py` | Writes rows to PostgreSQL |
| `schedule.py` | Saves the session times of this year and the next one, from OpenF1 |

1. **Reference data first:** seasons, circuits, constructors and drivers, because
   everything else refers to them.
2. **Then one kind of data at a time:** results, sprints, qualifying, standings
   and pit stops.
3. **One season per transaction:** if anything fails, that season is undone
   completely and earlier seasons stay.
4. **Two ways to save:** drivers, races and other rows that are referred to are
   *upserted* (updated if they exist, inserted if not), so their ids never change.
   Results and standings are deleted and inserted again, so corrections and
   withdrawn results are always right.
5. **Safety check:** if the provider sends nothing for a season that has data, the
   import stops instead of deleting it.
6. **Log:** each run is recorded in `import_runs`. The schedule stores the time on
   its own rows instead, in `imported_at`.
