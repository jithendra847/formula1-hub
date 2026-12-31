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

## Backend (`backend/`)

| Folder or file | Responsibility |
|---|---|
| `app/main.py` | Creates the FastAPI app and connects the parts |
| `app/api/v1/routes/` | Receives requests and returns responses. No queries here |
| `app/api/v1/parameters.py` | Rules for request values, such as page size and years |
| `app/services/` | Application logic and database queries, one file per topic |
| `app/core/config.py` | Settings, read from `.env` in the project root |
| `app/core/database.py` | The connection to PostgreSQL |
| `app/core/session.py` | Gives each request its own database session |
| `app/core/errors.py` | Turns errors into safe API responses |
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
- **Schema:** decides which fields leave the API (`DriverRead`).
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

## Frontend (`frontend/src/`)

```mermaid
flowchart LR
    Page["SeasonPage.tsx"] --> Hook["seasonQueries.ts<br/>one hook per request"]
    Hook --> Api["services/api.ts<br/>getData()"]
    Api --> FastAPI
```

| Folder or file | Responsibility |
|---|---|
| `main.tsx`, `App.tsx` | Start the app |
| `app/router.tsx` | Maps URLs to pages |
| `services/api.ts` | `getData()`, the only function that calls FastAPI |
| `types/f1.ts` | The shapes of the data FastAPI returns |
| `utils/format.ts` | Turns names, dates and positions into text |
| `components/` | Parts shared by pages: header, facts, table style, messages, layout |
| `features/home/` | Homepage: championship panel, latest race and standings |
| `features/seasons/` | Season page: header, calendar and standings |
| `features/races/` | Race page: details and results |
| `pages/PlaceholderPage.tsx` | Temporary page for the unfinished sections |
| `test/renderPage.tsx` | Opens a page with a fake API, for tests |
| `index.css` | Colours, fonts and shared styles |

Each section has its own folder in `features/`, with its pages and one `...Queries.ts`
file. TanStack Query remembers answers for five minutes, so two parts of a page can
ask for the same data and only one request is sent.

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
6. **Log:** each run is recorded in `import_runs`.
