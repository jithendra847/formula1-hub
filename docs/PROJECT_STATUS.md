# Project status

Last updated: 1 January 2027

## Where we are

- **Online:** https://formula1-hub.vercel.app since 31 December 2026
- **Finished:** Stages 0 to 8 and 10 to 14. Stage 9 (user accounts) is skipped
- **Next:** nothing is planned. New results arrive every Monday by themselves. Ideas are in
  [Future improvements](ROADMAP.md#future-improvements)
- **Blocked by:** nothing

Every page shows real data.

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
| Backend tests | 204 passed |
| Frontend tests | 85 passed |
| Frontend lint, type check and build | Passed |
| Home, season, race, driver, team, circuit, race control, analytics, history, telemetry and search pages in a browser, desktop and phone size | Correct |
| Before and after the simplification: 73 API answers, and 32 pages in two widths | Equal, except the order of records with the same number |
| Circuit maps against the measured car positions of 23 circuits | Shapes 6 to 28 metres off on average, start lines at most 76 metres, all directions right |
| DRS zones of 70 race weekends, 2023 to 2025 | The same places in every year of a circuit. Singapore got a fourth zone in 2024 |
| All 1,172 races and 78 circuits have a layout | Yes |
| The Wikipedia articles of 878 drivers, 214 teams, 78 circuits, 77 seasons and 1,172 races | None is about somebody else. 26 drivers, 11 teams and one race have no text there, so they only have the link |
| The main pictures of the 878 driver articles | 433 are used. 44 unclear ones were looked at, and all show people |
| The live website after Stage 14: 18 pages, phone and desktop size | All show data. Nothing is blocked or runs off the side. "Try again" and the pages for unknown addresses work |
| 22 pages at 375, 768 and 1440 pixels | Nothing runs off the side or stays on "Loading" |
| The grey bars, with an API that was slowed down, on phone and desktop size | They fit the screen. On the homepage the page moves less than 30 pixels when the data arrives |
| 12 pages with an API that only sent errors | All show "Try again". On two of them it was clicked after the API worked again, and the data came |
| The built website without the file of the analytics page, as after a new version | "Something went wrong" with a button, and the button opens the page |
| The weekly import on a copy of the database without the last race of 2026 | The race came back in 69 seconds, and every race table equals the original |
| The same import with a 2027 calendar but no results yet | Works twice in a row, and the results of 2026 stay |
| The first weekly import on GitHub, 1 January 2027 | Finished in 92 seconds. Every race table on Neon equals our own |
| The live website after the newest changes: 18 pages, phone and desktop size | All show data, texts and photos. Nothing is blocked or runs off the side |
| 24 pages with the new texts and photos at 375, 768, 1280 and 1440 pixels | Nothing runs off the side |
| 24 pages with maps and lists of the built website, at 375, 768, 1280 and 1440 pixels | Nothing runs off the side, nothing is blocked |
| The live website: 16 pages and 15 API addresses, phone and desktop size | All show data, and nothing is blocked. One slow moment, see [Acceptance](ACCEPTANCE.md#good-to-know) |
| Poles and fastest laps of all 820 drivers and 205 teams, and the trends of 77 seasons, against a separate count | Equal |
| A backup file loaded into a new database | All 58,331 rows |
| 130 quick requests to the live website from one visitor | 120 answered and 10 refused. Another visitor is not affected |
| The commands in [Deployment](DEPLOYMENT.md), on a temporary PostgreSQL server | All 58,331 rows copied, twice. The website's user can read and not change |
| 11 pages with the rules of `vercel.json`, the start command of `render.yaml` and the copied database | All load. The limit per visitor works |
| 16 pages of the built website with the strict security headers | Nothing is blocked, and a script added as a test does not run |
| 125 quick requests from one visitor, and some from two others | 120 answered and 5 refused. The others are not affected |
| 28 addresses at 375, 768, 1280 and 1440 pixels wide | Nothing is cut off or runs off the side |
| Contrast of all text on these pages | At least 4.89 to 1. The rule (WCAG AA) is 4.5 to 1 |
| Analytics of all 77 seasons: podiums against a separate SQL count, points against the official standings | Equal, except the seasons in decision 29 |
| All 82 records on the History page against the driver and team profiles | Equal |
| Laps of two races (2023 and 2026) against PostgreSQL | Fastest laps 41 of 41 equal, lap counts 42 of 42, tyre changes 41 of 42 |
| Races connected to OpenF1 sessions by date, 2023 to 2026 | 93 of 93 races found, no session matches two |
| Three OpenF1 results (two races, one qualifying) against PostgreSQL | Same order, 64 of 64 places |
| Wins, podiums and titles of 14 well-known drivers | Equal the known figures |
| Models match the migrations | Yes |
| `npm audit` (all packages) | 0 vulnerabilities |
| Known weaknesses of all 31 Python packages (PyPI) | 0 |
| Passwords or keys in the files and the Git history | None |
| 19 database endpoints | 10 to 217 ms each |
| 200 requests, 20 at the same time | All answered, slowest 0.8 seconds |

## Audit

### Working

- FastAPI app with 42 endpoints, and API documentation
- Import of all F1 history, which can be repeated and resumed
- Endpoints for drivers, constructors, circuits, seasons, races, results and
  standings that read from PostgreSQL, with paging, search and filters
- Clients for Jolpica and OpenF1, both confirmed against the real services
- PostgreSQL with 13 tables and six migrations
- Homepage and navigation, with the next race, current season, standings and
  latest race
- Search box in the menu for drivers, teams, circuits and seasons
- Seasons page (calendar and standings)
- Race page (results, qualifying, sprint and pit stops)
- Driver and team lists with search, filter and order, and a profile for each driver
  and team, with poles, fastest laps, points and the drivers of a team
- Circuit list with search, filter and order, and the races and winners at each circuit
- Race Control page: results and messages of every finished session since 2023
- Analytics page: points, podiums and places gained in every season
- History page: all champions, the driver and team records, and trends since 1950
- Compare page: two drivers or two teams of any era
- Telemetry page: lap times of two drivers, fastest laps and tyres since 2023

### Incomplete

- Speed, throttle and brake data is in the API but not on a page
- The schedule is only as new as the last import, so a changed start time appears
  after the next one
- The tests do not run on GitHub yet, only on our own computer

### Problems to fix

| Problem | Stage |
|---|---|
| The database password on our own computer is short. The two online passwords are long and random | Accepted |
| Two very busy visitors together can still use up OpenF1's limit of 30 requests a minute. Database pages keep working | Accepted |

### Compatibility

All backend packages install and pass their tests on Python 3.14.0 with
PostgreSQL 19.0. The frontend builds on Node.js 24. One warning: FastAPI's test
client will need `httpx2` instead of `httpx` in a future version.

## Changes in Stage 14

- Added maps of all 78 circuits in 160 layouts, each with the years it was used
- The circuit and race pages show a large map. Circuits used since 2023 have the start line
  and the direction, and the DRS zones of 2023 to 2025
- The circuit list, the season calendar and the next race show a small shape
- Added `tools/build_circuit_maps.py`, which makes the files. See decision 59
- Shared sizes for text, buttons and corners, a menu in line with the page, and table
  headings that stay on the screen
- Added texts: the story of Formula 1, short explanations, an introduction on the homepage,
  sentences about each season and career, and introductions from Wikipedia. See decision 60
- Added photos of drivers with their photographer. See decision 61
- Added a weekly import on GitHub, which writes to the online database. See decision 62
- Added grey bars while something loads, a "Try again" button after an error, and clearer
  pages for unknown addresses and seasons without results. See decision 63
- Added an icon for the browser tab (`favicon.svg`) and one for the home screen of iPhones

## Changes in Stage 13

- Compared every original requirement with the project, see [Acceptance](ACCEPTANCE.md)
- Added the Compare page, with links from the homepage, the profiles and the analytics
- Added poles, fastest laps and points to the career of drivers and teams
- Added the drivers of the latest season to each team, and the car number to each driver
- Added `GET /history/trends` and the Trends tab
- Added links to Wikipedia, because we have no photos or track maps
- Added a tested backup to [Deployment](DEPLOYMENT.md#backup)
- The card on the homepage for circuits is now for the comparison. Circuits stay in the menu

## Changes in Stage 12

- The API sends security headers, and the built website is tested with a strict list
- One visitor can send 120 requests a minute, and 20 to OpenF1
- Added `migrations/read_only_user.sql` and [Deployment](DEPLOYMENT.md)
- Added `render.yaml` and `frontend/vercel.json`, the settings for Render and Vercel
- The website is online with Vercel, Render and Neon
- Added `neon.ts`, so that Neon's command line tool never changes `.env`

## Simplification before Stage 12

All code was read again, and repeated or unused parts were removed. That is about 350
lines less, and the website does the same as before.

- Backend: races, wins and podiums are counted in one function instead of five places,
  one function reads race and sprint results, and nine empty classes are gone
- Frontend: all 31 requests use `useData` or `usePage`, and tables share the same parts for
  the name of a driver and team
- Tests open the real addresses of the website
- Records with the same number are now in alphabetical order. Before, the order was
  accidental

## Changes in Stage 11

- Removed the `GET /seasons/{season}/calendar` endpoint and five unused files
- The menu stays on the screen while scrolling, and fits on a tablet
- Keyboard: a clear coral ring shows the focus, and the first link jumps over the menu
- Every page has its own name in the browser tab, and a heading
- The homepage has no text smaller than 12 pixels, and its faint text is easier to read
- The homepage links to Telemetry instead of a "Technology" section that did not exist
- The tyre page shows the laps of tyre changes as text, not only under the mouse
- A page opened from the address bar always starts at the top

## Changes in Stage 10

- The backend remembers OpenF1 answers for ten minutes, and compresses large answers:
  the laps of a race are 32 kB instead of 283 kB
- Other websites can only read from the API, and `driver_number` must be 1 to 99
- Added a page for unknown addresses and for broken pages
- The description of the website no longer promises live data

## Changes in Stage 8

- Added the search box in the menu and the page with its results
- Added a filter and an order to the driver, team and circuit lists, `GET /filters`, and
  `sort_by` and `order` for constructors and circuits
- Added links between a race, its lap times, its race control messages and the season
  charts
- All dropdowns are now one shared component, `Select`

## Changes in Stage 7

- Added the Telemetry page, with the same session list as Race Control
- Added the Analytics page with three charts and a table, for drivers and teams
- Added `GET /analytics/{year}/{championship}`
- Added the History page, `GET /history/champions` and `GET /history/records/...`
- The season picker and the title of overview pages are now shared components,
  `YearPicker` and `PageIntro`

## Changes in Stage 6

- Added the Race Control page: every finished session since 2023, with its result and
  its race control messages
- Added `GET /openf1/sessions/{session_key}/results`
- Gave all OpenF1 endpoints a checked response type
- The OpenF1 client tries once more when OpenF1 is busy
- Added the next race to the homepage: a countdown and all session times, shown in
  the visitor's time zone
- Added the `scheduled_sessions` table (migration `06876500371b`), its import from
  OpenF1, and `GET /schedule/next-race`

## Changes in Stage 5

- Added the circuit list and a page for each circuit, with a `circuit` option on
  `GET /results`
- The circuit search also finds countries
- Added qualifying, sprint and pit stops to the race page, as tabs
- Added the driver list with search, and a profile for each driver
- Added the same list and profiles for teams
- Added `GET /drivers/{driver_ref}/career` and
  `GET /constructors/{constructor_ref}/career`
- Searches for drivers, constructors and circuits now ignore accents, in migration
  `5c0f7d2a9b14`
- Driver and team names in the standings and results open their profiles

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
