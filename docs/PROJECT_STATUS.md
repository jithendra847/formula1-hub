# Project status

Last updated: 31 December 2026

## Where we are

- **Finished:** Stage 0 (audit), Stage 1 (database and backend foundation),
  Stage 2 (backend API), Stage 3 (F1 data import) and Stage 4 (frontend connected
  to the backend)
- **Next:** Stage 5 (core pages: drivers, constructors, circuits, race details)
- **Blocked by:** nothing

The homepage, the Seasons page and the race pages show real data.

## Imported data

| Data | Rows | Covers |
|---|---|---|
| Races | 1,172 | 1950 to 2026 |
| Race results | 26,379 | 1950 to 2026 |
| Sprint results | 612 | 2021 to 2026 |
| Qualifying results | 11,474 | 1994 to 2026, complete from 2003 |
| Pit stops | 13,129 | 2011 to 2026 |
| Driver standings | 3,131 | 1950 to 2026 |
| Constructor standings | 924 | 1958 to 2026 |
| Drivers, constructors, circuits | 886, 214, 78 | |

How it was checked on 31 December 2026:

- Race, result, sprint and qualifying counts equal Jolpica's own totals
- Since 2010, race points plus sprint points equal the official standings for all
  396 driver entries
- Wins counted from results equal the official wins in every season
- Every season has exactly one champion, and no season has a missing round

The data lives in your local PostgreSQL, not in Git. A new computer needs to run
the import again.

## Latest checks

| Check | Result |
|---|---|
| Backend tests | 144 passed |
| Frontend tests | 14 passed |
| Frontend lint, type check and build | Passed |
| Home, season and race pages in a browser, desktop and phone size | Correct |
| Models match the migrations | Yes |
| `npm audit` (all packages) | 0 vulnerabilities |
| Python package vulnerabilities | Not checked yet |

## Audit

### Working

- FastAPI app with 33 endpoints, and API documentation
- Import of all F1 history, which can be repeated and resumed
- Endpoints for drivers, constructors, circuits, seasons, races, results and
  standings that read from PostgreSQL, with paging, search and filters
- Clients for Jolpica and OpenF1, both confirmed against the real services
- PostgreSQL with 12 tables and four migrations
- Homepage and navigation, with the current season, standings and latest race
- Seasons page (calendar and standings) and race page (results)

### Incomplete

- Seven of the nine sections in the navigation are placeholders
- The race page does not show qualifying, sprints or pit stops yet
- The weekly automatic update is described in the README but not switched on
- ECharts is installed but not used
- No continuous integration or deployment setup

### Problems to fix

| Problem | Stage |
|---|---|
| Provider endpoints return unchecked `list[dict]` data | 6 |
| Search does not match accents: "Perez" will not find "Pérez" | 8 |
| `backend/.env.example` is out of date and can be deleted; the root file replaces it | Any |

### Compatibility

All backend packages install and pass their tests on Python 3.14.0 with
PostgreSQL 19.0. The frontend builds on Node.js 24. One warning: FastAPI's test
client will need `httpx2` instead of `httpx` in a future version.

## Changes in Stage 4

- The homepage and menu show the season of the latest race, not a fixed year
- Added the Seasons page and the race page, with loading, empty and error messages
- Added a `position` filter to `GET /results`, so one request returns all winners
- Added frontend tests with Vitest and Testing Library
- New pages open at the top. Smooth scrolling was removed because it delayed this

## Changes in Stage 3

- Added the importer (`python -m app.importer`) and imported all 77 seasons
- Added tables for sprints, qualifying, pit stops, standings and the import log
- Added five endpoints for them. The two standings endpoints replace the ones that
  asked Jolpica, which cut off seasons with more than 100 drivers
- The Jolpica client now reads all pages, identifies itself, and can wait and retry
- Added tests for the importer and the new endpoints

## Changes in Stage 2

- Added 13 endpoints and the `services/` folder
- Removed the unused `repositories/` folder and its two test files
- Moved error handling into `core/errors.py`, and added checks on request values
- OpenF1's "no results" answer is now an empty list, not an error
- Removed `pandas`, `numpy` and `python-dateutil` from `requirements.txt`
- Added 58 tests: 36 for the new endpoints and 22 for provider problems

## Changes in Stage 1

- Corrected table rules that real F1 history breaks, in migration `2e7dd29b6a61`
- Added the `DatabaseSession` dependency, database error handling and a database
  health check
- Added 12 tests that run on a temporary PostgreSQL database
- Changed `requirements.txt` from UTF-16 to UTF-8, with the same versions
- Moved the settings template to the project root, where the app looks for `.env`
