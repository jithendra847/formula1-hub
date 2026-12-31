# Roadmap

A stage is done only when its acceptance criteria have been checked.

| Stage | Status |
|---|---|
| 0. Repository audit | Done |
| 1. Database and backend foundation | Done |
| 2. Backend API | Done, with some work moved to later stages |
| 3. F1 data import | Done |
| 4. Frontend and backend integration | Done |
| 5. Core pages | **Next.** Home, seasons and race results done |
| 6. Current race experience | Not started |
| 7. Analytics | Not started |
| 8. Search and filtering | Not started |
| 9. User accounts | Not started (planned for after the core product) |
| 10. Quality, security, performance | Ongoing. Backend and frontend tests |
| 11. Design review | Not started |
| 12. Deployment | Not started |
| 13. Final acceptance | Not started |

## Stage 1: database and backend foundation (done)

- [x] PostgreSQL connection, sessions and migrations work
- [x] All six tables exist, with rules tested against real data
- [x] Routes can receive a database session
- [x] Database errors return safe responses
- [x] No SQLite or other database is used

## Stage 2: backend API (done)

- [x] Services and read endpoints for drivers, constructors, seasons, races,
      circuits and results, reading from PostgreSQL
- [x] Pagination, filtering and sorting
- [x] Typed responses for every new endpoint
- [x] Invalid values return 422, missing records 404, and no data an empty list
- [x] Errors handled in one place
- [x] Logging, with a `LOG_LEVEL` setting

Moved to later stages: typed OpenF1 responses (Stage 6), statistics and analytics
(Stage 7).

## Stage 3: F1 data import (done)

- [x] Importer that reads all pages, respects rate limits and can be resumed
- [x] Running an import twice does not create duplicates
- [x] Every import is logged, and every season shows when it was last imported
- [x] Seasons, circuits, constructors, drivers, races and race results,
      1950 to 2026, checked against the source
- [x] Sprint results, qualifying results and pit stops
- [x] Driver and constructor standings, read from PostgreSQL instead of Jolpica
- [x] One command updates the newest season. The README explains how to run it
      every week automatically

**Accepted when** history and the current season can be imported, stored and
read reliably, and every season shows when it was last updated.

## Stage 4: frontend integration (done)

- [x] API service, TanStack Query and typed hooks
- [x] Loading, error and empty states
- [x] Set up frontend tests
- [x] Seasons page: calendar, both standings, and race results for every year
- [x] Real season, standings and latest race on the homepage and in the menu

**Accepted when** pages show real data from FastAPI.

## Stage 5: core pages (next)

Home, drivers, constructors, seasons, races and circuits.

- [x] Home
- [x] Seasons
- [x] Race results
- [ ] Qualifying, sprint and pit stops on the race page
- [ ] Drivers, constructors and circuits

**Accepted when** all are responsive and use real data.

## Stage 6: current race experience

Countdown, session schedule, and results of completed sessions, with typed
responses for the OpenF1 endpoints.
**Accepted when** the data is accurate and its age is shown. Nothing is called
"live" unless a real-time source is added.

## Stage 7: analytics

Driver, constructor and historical analysis with ECharts, including the statistics
and analytics endpoints.
**Accepted when** calculations are checked against source records.

## Stage 8: search and filtering

**Accepted when** search, filters, sorting and links between pages behave the
same way everywhere.

## Stage 9: user accounts

Registration, login, favourites and saved comparisons.
**Accepted when** passwords are hashed, access is checked and no secret is exposed.

## Stage 10: quality, security, performance

**Accepted when** all tests pass and no critical security or data problem is known.

## Stage 11: design review

**Accepted when** desktop, tablet and mobile layouts, contrast and keyboard
navigation have been checked on every page.

## Stage 12: deployment

**Accepted when** the deployed site, API and database work together and the
steps are documented.

## Stage 13: final acceptance

**Accepted when** every criterion above is met and recorded in a final report.
