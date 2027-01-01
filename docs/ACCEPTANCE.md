# Acceptance report

Checked on 31 December 2026. Every requirement of the project was compared with the code,
the data and the website.

**Result:** everything that was asked for works, except the points under
[Not included](#not-included). The parts marked "new" were added during this check. They
work on our own computer and go online with the next push.

## Pages

| Requirement | State |
|---|---|
| Homepage | Works: season, next race with countdown, latest race, both championships |
| Drivers | Works: list, search, filters. Profile with number, titles, wins, podiums and every season. New: poles, fastest laps, points |
| Constructors | Works: the same as drivers. New: the drivers of the latest season |
| Seasons | Works: calendar, winners and both standings, 1950 to 2026 |
| Races | Works: result with starting grid, qualifying, sprint, pit stops, fastest lap |
| Circuits | Works: list, search, all races and winners, most wins. New: a map of every layout since 1950 |
| Current race experience | Works: countdown, session times, and every finished session since 2023 |
| Analytics | Works: points, podiums and places gained in each season, champions, records, lap times, tyres. New: comparison of two drivers or teams, and trends since 1950 |
| Search, filters, sorting, links | Work, and ignore accents |
| Phone, tablet, laptop, desktop | Nothing runs off the side at 375, 768, 1280 and 1440 pixels |

## Technology

| Requirement | State |
|---|---|
| Backend | 42 endpoints, 204 tests pass |
| Frontend | 85 tests, style check, type check and build pass |
| Database | 13 tables with real data since 1950, the models match the migrations |
| Correct numbers | Poles, fastest laps and trends equal a separate count for all 820 drivers, 205 teams and 77 seasons. Earlier checks are in [Project status](PROJECT_STATUS.md#latest-checks) |
| Security | Read-only database user online, limit per visitor, strict security headers, no passwords in Git, no known weak packages |
| Online | 18 pages of https://formula1-hub.vercel.app checked in two sizes. New results are imported every Monday |
| Backup | A backup file was loaded into a new database, with all rows. New: the steps in [Deployment](DEPLOYMENT.md#backup) |
| Only allowed technology | No MongoDB, SQLite, Redis or Docker |
| Documents | All seven that were asked for, and Deployment and this report |

## Not included

| Requirement | Why |
|---|---|
| User accounts | Skipped on purpose, see decision 42 |
| Live timing | OpenF1's live data is paid. The website never calls anything live, see decision 26 |
| Photos of every driver | 433 drivers have one from Wikipedia, with its photographer and licence. For the others there is no suitable free photo, see decision 61 |
| Turn numbers on the circuit maps | The only source has no licence that allows it, see decision 59 |
| Speed, throttle and brake | In the API, but too large and slow for a page, see decision 38 |
| Fastest laps before 2004, qualifying before 1994, pit stops before 2011 | The source does not have them. The website says so or leaves them out |

## Good to know

- In one check of the live website, two circuit pages stayed on "Loading" for more than six
  seconds. It did not happen again: the same pages then opened in a quarter of a second, and
  90 more requests took at most 0.6 seconds. Eight requests at once after seven quiet minutes
  took about one second. The cause is unknown.
- After 15 quiet minutes the free backend sleeps, and the first visitor waits about a minute.
- New results appear on Monday, when GitHub imports them. They are never live. See
  [Update the data](DEPLOYMENT.md#update-the-data).
