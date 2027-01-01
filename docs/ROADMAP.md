# Roadmap

A stage is done only when its acceptance criteria have been checked.

| Stage | Status |
|---|---|
| 0. Repository audit | Done |
| 1. Database and backend foundation | Done |
| 2. Backend API | Done, with some work moved to later stages |
| 3. F1 data import | Done |
| 4. Frontend and backend integration | Done |
| 5. Core pages | Done |
| 6. Current race experience | Done |
| 7. Analytics | Done |
| 8. Search and filtering | Done |
| 9. User accounts | Skipped, see decision 42 |
| 10. Quality, security, performance | Done |
| 11. Design review | Done |
| 12. Deployment | Done |
| 13. Final acceptance | Done |
| 14. Circuit maps and refinements | Done |

What could come next is in [Future improvements](#future-improvements).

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

## Stage 5: core pages (done)

Home, drivers, constructors, seasons, races and circuits.

- [x] Home
- [x] Seasons
- [x] Race results
- [x] Drivers: list with search, and a profile for each driver
- [x] Qualifying, sprint and pit stops on the race page
- [x] Teams (constructors): list with search, and a profile for each team
- [x] Circuits: list with search, and the races and winners at each circuit

**Accepted when** all are responsive and use real data.

## Stage 6: current race experience (done)

- [x] Countdown and session times of the next race
- [x] Results and race control messages of completed sessions, since 2023
- [x] Typed responses for the OpenF1 endpoints

**Accepted when** the data is accurate and its age is shown. Nothing is called
"live" unless a real-time source is added.

## Stage 7: analytics (done)

- [x] Season charts for drivers and teams: points, podiums and places gained
- [x] History page: champions and records since 1950
- [x] Comparison of two drivers or two teams of any era
- [x] Poles, fastest laps and points on the profiles, and the drivers of each team
- [x] Trends since 1950: cars that finished, races and different winners
- [x] Telemetry page: lap times and tyres of a session. Speed is left out for now, see
      decision 38

**Accepted when** calculations are checked against source records.

## Stage 8: search and filtering (done)

- [x] Search box in the menu for drivers, teams, circuits and seasons
- [x] Filters and sorting on the driver, team and circuit lists
- [x] Links between a race, its lap times, its race control messages and the season charts

**Accepted when** search, filters, sorting and links between pages behave the
same way everywhere.

## Stage 9: user accounts (skipped)

The website works without them, see decision 42.

## Stage 10: quality, security, performance (done)

- [x] Packages, Git history and settings checked for security problems
- [x] OpenF1 answers remembered, large answers compressed
- [x] A page for unknown addresses and for broken pages

**Accepted when** all tests pass and no critical security or data problem is known.

## Stage 11: design review (done)

- [x] 28 addresses measured at 375, 768, 1280 and 1440 pixels wide
- [x] Contrast, text size, headings, page titles and names of buttons and links
- [x] Keyboard: visible focus, order, and a link that jumps over the menu

**Accepted when** desktop, tablet and mobile layouts, contrast and keyboard
navigation have been checked on every page.

## Stage 12: deployment (done)

The code is ready:

- [x] Security headers for the API, and a tested list for the website
- [x] A limit on requests per visitor
- [x] A script for a PostgreSQL user that can only read
- [x] Neon, Render and Vercel chosen, with their settings files
- [x] Steps for all three, tested on a temporary PostgreSQL server

Online at https://formula1-hub.vercel.app, see [Deployment](DEPLOYMENT.md):

- [x] The database on Neon, with the data and the read-only user
- [x] The backend on Render
- [x] The website on Vercel, with HTTPS and the security headers
- [x] The checks at the end of the steps
- [x] Backup file, tested by loading it into a new database

**Accepted when** the deployed site, API and database work together and the
steps are documented.

## Stage 13: final acceptance (done)

The report is in [Acceptance](ACCEPTANCE.md).

- [x] Every original requirement compared with the project
- [x] Missing parts added: comparison, trends, career numbers, team drivers and backup
- [x] The live website checked on phone and desktop size
- [x] The newest changes pushed, and checked on the live website

**Accepted when** every criterion above is met and recorded in a final report.

## Stage 14: circuit maps and refinements (done)

The design stays as it is. Only details get better.

- [x] A map of every circuit, on the circuit and race pages, with the start line, the
      direction and the DRS zones where they are known
- [x] Small shapes in the circuit list, the season calendar and at the next race
- [x] Text sizes, alignment, menu, tables, cards, buttons and charts
- [x] Texts: the story of Formula 1, explanations, and introductions for drivers, teams,
      circuits, seasons and races
- [x] Photos of drivers, with the photographer and the licence
- [x] An import of new results every Monday, on GitHub
- [x] Its first run on GitHub
- [x] Placeholders while loading, "Try again" after an error, and empty pages
- [x] Every page checked in three sizes

**Accepted when** every page looks like a more polished version of the same website, and
all tests pass.

## Future improvements

The project is complete without these. They are ideas, and nothing here is started. The best
ones to begin with are at the top of each table.

### Quality

| Idea | Why | Size |
|---|---|---|
| Run all tests on GitHub after every push | A mistake is found before visitors see it | Small |
| Import every day during the season | Corrected results and changed start times arrive sooner than on Monday | Small |
| A picture and a text when somebody shares a link | A link in a chat or on LinkedIn looks like a real website | Small |
| Screenshots in the README | Visitors on GitHub see the website without opening it | Small |
| A licence file | Others know what they may do with the code | Small |
| Read pit stops again after an import | A correction by the source also reaches old races | Small |
| Tests that click through the website in a real browser | Today this is checked by hand | Medium |
| A list of all pages for search engines | Drivers and races can be found on Google | Medium |

### New features

| Idea | Why | Size |
|---|---|---|
| Favourite drivers and teams, saved in the browser | Personal, but without accounts and passwords | Small |
| "What if" championships | Shows who would have won with the points system of another year. All data is already there | Medium |
| Who can still become champion | Shows after each race how many points are left. All data is already there | Medium |
| Speed, throttle and brake of one lap | Compares two drivers corner by corner. One lap at a time keeps the data small, see decision 38 | Large |
| The website in other languages | More visitors can read it | Large |

### Waiting for something outside the project

| Idea | What is needed |
|---|---|
| No wait for the first visitor | A paid server, because the free one sleeps after 15 quiet minutes |
| Live timing during a race | Paid access to OpenF1's live data, see decision 26 |
| Turn numbers on the circuit maps | Permission from the source, see decision 59 |
| Photos of more drivers | Photos with a free licence, see decision 61 |
| User accounts | A feature that really needs them, see decision 42 |
