# Decisions

## Rule number 1: simple code

The code must always be very simple. Plain functions, loops and dictionaries come
before clever or shorter solutions. Every file should be easy for a student to
read, change and explain. This rule outranks every decision below.

## 1. Test against real PostgreSQL

Tests create a temporary `f1_hub_test` database, run the real migrations and
delete it afterwards. SQLite would be quicker to set up, but it behaves
differently, and the project does not use it. The development database is never
changed by tests.

## 2. Check table rules against real data

The first schema had two rules that real history breaks: unique driver codes
and one result per driver per race. Both were found by comparing the rules with
Jolpica records, and corrected while the tables were empty.

## 3. Handle errors in one place

`core/errors.py` covers missing records, provider failures and database failures
for every route. It replaced the same `try/except` block in 14 routes, and no
error can leak SQL or connection details to a user.

## 4. `DATABASE_URL` has no default

The backend refuses to start without it. A clear error at startup is better than
quietly connecting to the wrong database.

## 5. Jolpica for history, OpenF1 for session detail

Checked on 31 December 2026:

| | Jolpica F1 | OpenF1 |
|---|---|---|
| Covers | 1950 to 2026 | 2023 onwards |
| Good for | Calendars, results, standings | Laps, stints, race control, telemetry |
| Free limits | 4 requests/second, 500/hour, 100 rows per page | 3 requests/second, 30/minute |
| Licence | CC BY-NC-SA 4.0, non-commercial | CC BY-NC-SA 4.0, non-commercial |

What this means for the design:

- Imported data must be stored in PostgreSQL. Calling providers on each page
  view would soon hit the limits.
- The importer must read page by page. The 2026 season has 506 results.
- The importer should make about one request per second and wait when it receives
  status 429. We were blocked for a short time during testing.
- **OpenF1's real-time data needs a paid plan.** With the free plan F1 Hub can
  show completed sessions, and must not call anything "live".

## 6. Services instead of repositories

The `repositories/` folder was removed on 31 December 2026. No route used it, and
SQLAlchemy sessions already provide what its classes wrapped. The path is now
route → service → SQLAlchemy, with one layer fewer to follow.

## 7. The public API is read-only

F1 data comes from the import, so nobody should create or change it through the
API. Writing endpoints will arrive with user accounts, for things users own, such
as favourites.

## 8. Readable names in addresses

Drivers, constructors and circuits are found by the provider's name
(`/drivers/max_verstappen`), not a database number. Addresses are readable and
stay the same if the data is imported again. Races have no such name, so they
use their database id.

## 9. No pandas or numpy

Nothing imported them. PostgreSQL can calculate totals and averages itself.

## 10. Import one season per transaction

Loading 77 seasons takes many requests, and any of them can fail. Saving each
season separately means a failure loses one season's work at most, and the import
can continue from there.

## 11. Import through the API instead of database dumps

Jolpica also offers dumps of its whole database, 14 days old on the free plan.
The API needs more requests, but the same code then updates the current season
after each race, and the data is up to date.

## 12. Retry in the importer, not in the website

The importer makes about one request per second and waits up to ten minutes when
the provider is busy. A visitor should never wait like that, so API routes that
call Jolpica fail at once with a clear error.

## 13. Store the official standings

Standings could be calculated from results for recent seasons, but not for older
ones, where only the best results counted. The official tables are always right.

## 14. Import each kind of data separately

Pit stops need one request per race, over 300 in total. Separate imports mean a
problem with one kind of data does not repeat or undo the others.

## 15. Use addresses without a server name in the frontend

The frontend asks for `/api/v1/...`. During development, Vite forwards these
requests to FastAPI. So the finished website contains no `localhost` address, and
the browser sees one server, which avoids cross-origin problems.

## 16. Keep the open year and tab in the address

`/seasons/1976?view=drivers` can be shared, reloaded and reached with the back
button. It also needs no extra state in the code.

## 17. Test the frontend with Vitest and Testing Library

Vitest uses the existing Vite settings. Testing Library checks what a visitor sees
instead of how the code works, and jsdom stands in for the browser. They are used
only for development and are not part of the finished website.

## 18. The homepage shows the season of the latest race

The year on the homepage and in the menu comes from the newest race that has
results. In January a new season already exists but has no standings, so the finished
season stays until the first race. The date is always shown, and nothing is called
"live".
