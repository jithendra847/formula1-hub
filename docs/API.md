# API

Base path: `/api/v1`. Interactive documentation runs at
http://localhost:8000/docs while the backend is running.

## Endpoints that read from PostgreSQL

| Endpoint | Returns | Options |
|---|---|---|
| `GET /drivers` | Drivers | `search`, `nationality`, `sort_by`, `order` |
| `GET /drivers/{driver_ref}` | One driver | |
| `GET /drivers/{driver_ref}/career` | Races, wins, podiums, poles, fastest laps, points, titles and every season | |
| `GET /constructors` | Constructors | `search`, `nationality`, `sort_by`, `order` |
| `GET /constructors/{constructor_ref}` | One constructor | |
| `GET /constructors/{constructor_ref}/career` | The same for a constructor | |
| `GET /circuits` | Circuits | `search`, `country`, `sort_by`, `order` |
| `GET /circuits/{circuit_ref}` | One circuit | |
| `GET /filters` | Every nationality and country the three lists can filter by | |
| `GET /seasons` | Seasons, newest first | `order` |
| `GET /seasons/{year}` | One season | |
| `GET /seasons/{year}/races` | Races in calendar order | |
| `GET /races` | Races, newest first | `year`, `circuit`, `order` |
| `GET /races/{race_id}` | One race | |
| `GET /races/{race_id}/results` | Full classification | |
| `GET /races/{race_id}/qualifying` | Qualifying results (from 1994, complete from 2003) | |
| `GET /races/{race_id}/sprint` | Sprint results (from 2021) | |
| `GET /races/{race_id}/pit-stops` | Pit stops (from 2011) | |
| `GET /results` | Results from many races | `year`, `driver`, `constructor`, `circuit`, `position` |
| `GET /standings/{season}/drivers` | Official driver standings | |
| `GET /standings/{season}/constructors` | Official constructor standings (from 1958) | |
| `GET /analytics/{year}/{championship}` | Points after each race, podiums and average positions. `{championship}` is `drivers` or `constructors` | |
| `GET /history/champions` | Both champions of every finished season, newest first | |
| `GET /history/records/drivers` | Most titles, wins, podiums and races | |
| `GET /history/records/constructors` | The same for constructors | |
| `GET /history/trends` | Races, different winners, starts and finishes of every season, oldest first | |
| `GET /schedule/next-race` | All sessions of the next race weekend, with start times | |
| `GET /health/database` | Database status | |

- `*_ref` is the provider's name for a record, such as `max_verstappen`,
  `mercedes` or `spa`. The `driver`, `constructor` and `circuit` options use it too.
- `{season}` is a year from 1950, or `current` for the newest season.
- Race details that do not exist, such as a sprint in most races, are empty lists.
- `GET /schedule/next-race` is an empty list when no race is planned. `imported_at`
  says how old the schedule is.
- In `/analytics`, `points_by_round` holds all points scored, with sprints.
  `official_points` can be lower, see decision 29. The averages use only races that
  were finished and not started from the pit lane.
- Each record list has the best ten, and everyone who is level with tenth place. Equal
  numbers are in alphabetical order.
- In a career, `poles` counts first places on the grid, `fastest_laps` begins in 2004, and
  `points` is the sum of the official standings, see decision 56.
- `search` ignores capitals and accents: `perez` finds "Pérez".
- `sort_by` is `surname`, `nationality` or `date_of_birth` for drivers, `name` or
  `nationality` for constructors, and `name` or `country` for circuits. `order` is
  `asc` or `desc`. Missing values come last.
- Lists are paginated with `page` (from 1) and `page_size` (20 by default, 100 at most).

Example: Hamilton's 2021 results, 10 at a time.

```
GET /api/v1/results?driver=hamilton&year=2021&page_size=10
```

Each season includes `last_imported_at`, so a page can show how fresh its data is.
For championship points use the standings, not the sum of results; see
[Database](DATABASE.md).

## Endpoints forwarded to external providers

| Endpoint | Returns | Source |
|---|---|---|
| `GET /openf1/years/{year}/meetings` | Race weekends | OpenF1 |
| `GET /openf1/years/{year}/sessions` | Sessions in a year | OpenF1 |
| `GET /openf1/sessions/latest` | Most recent session | OpenF1 |
| `GET /openf1/sessions/{session_key}/drivers` | Drivers in a session | OpenF1 |
| `GET /openf1/sessions/{session_key}/results` | Final order of a finished session | OpenF1 |
| `GET /openf1/sessions/{session_key}/race-control` | Race control messages | OpenF1 |
| `GET /telemetry/{session_key}/positions` | Position changes | OpenF1 |
| `GET /telemetry/{session_key}/intervals` | Gaps to the leader | OpenF1 |
| `GET /telemetry/{session_key}/laps` | Lap and sector times; optional `driver_number` | OpenF1 |
| `GET /telemetry/{session_key}/car-data` | Speed, throttle, brake; optional `driver_number` | OpenF1 |
| `GET /telemetry/{session_key}/pit-stops` | Pit stops | OpenF1 |
| `GET /telemetry/{session_key}/stints` | Tyre stints | OpenF1 |

OpenF1 years start at 2023.
`{session_key}` is an OpenF1 number or `latest`. These responses keep the
provider's own field names. The OpenF1 responses contain only the fields listed in
`app/schemas/openf1.py`.

In qualifying, `duration` and `gap_to_leader` are lists with Q1, Q2 and Q3. For a
lapped car `gap_to_leader` is a text such as `+1 LAP`.

The backend remembers each OpenF1 answer for ten minutes, also for `latest`.
OpenF1 allows 3 requests a second and 30 a minute. When it is busy, the backend waits
one second and tries once more. After that it answers with 502.

## Limits

One visitor can send 120 requests a minute, and 20 of them to the OpenF1 endpoints. After
that the answer is 429 until the next minute starts.

`GET /health` returns the API status. `GET /` (no base path) returns a welcome message.

## Responses

One record, or a complete list:

```json
{
  "success": true,
  "message": "Driver retrieved.",
  "data": { "driver_ref": "hamilton", "surname": "Hamilton" }
}
```

One page of a list:

```json
{
  "success": true,
  "message": "Drivers retrieved.",
  "data": [],
  "pagination": { "page": 1, "page_size": 20, "total_items": 0, "total_pages": 0 }
}
```

Errors return a `detail` message:

| Status | Meaning |
|---|---|
| 404 | The record does not exist |
| 422 | The request is not valid |
| 429 | Too many requests from one visitor in this minute |
| 500 | Unexpected database error |
| 502 | An external F1 provider returned an error |
| 503 | PostgreSQL cannot be reached |
