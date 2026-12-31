# API

Base path: `/api/v1`. Interactive documentation runs at
http://localhost:8000/docs while the backend is running.

## Endpoints that read from PostgreSQL

| Endpoint | Returns | Options |
|---|---|---|
| `GET /drivers` | Drivers | `search`, `nationality`, `sort_by`, `order` |
| `GET /drivers/{driver_ref}` | One driver | |
| `GET /constructors` | Constructors | `search`, `nationality` |
| `GET /constructors/{constructor_ref}` | One constructor | |
| `GET /circuits` | Circuits | `search`, `country` |
| `GET /circuits/{circuit_ref}` | One circuit | |
| `GET /seasons` | Seasons, newest first | `order` |
| `GET /seasons/{year}` | One season | |
| `GET /seasons/{year}/races` | Races in calendar order | |
| `GET /races` | Races, newest first | `year`, `circuit`, `order` |
| `GET /races/{race_id}` | One race | |
| `GET /races/{race_id}/results` | Full classification | |
| `GET /races/{race_id}/qualifying` | Qualifying results (from 1994, complete from 2003) | |
| `GET /races/{race_id}/sprint` | Sprint results (from 2021) | |
| `GET /races/{race_id}/pit-stops` | Pit stops (from 2011) | |
| `GET /results` | Results from many races | `year`, `driver`, `constructor`, `position` |
| `GET /standings/{season}/drivers` | Official driver standings | |
| `GET /standings/{season}/constructors` | Official constructor standings (from 1958) | |
| `GET /health/database` | Database status | |

- `*_ref` is the provider's name for a record, such as `max_verstappen`,
  `mercedes` or `spa`. The `driver`, `constructor` and `circuit` options use it too.
- `{season}` is a year from 1950, or `current` for the newest season.
- Race details that do not exist, such as a sprint in most races, are empty lists.
- `sort_by` is `surname`, `nationality` or `date_of_birth`. `order` is `asc` or `desc`.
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
| `GET /seasons/{season}/calendar` | Races with practice and qualifying times | Jolpica |
| `GET /openf1/years/{year}/meetings` | Race weekends | OpenF1 |
| `GET /openf1/years/{year}/sessions` | Sessions in a year | OpenF1 |
| `GET /openf1/sessions/latest` | Most recent session | OpenF1 |
| `GET /openf1/sessions/{session_key}/drivers` | Drivers in a session | OpenF1 |
| `GET /openf1/sessions/{session_key}/race-control` | Race control messages | OpenF1 |
| `GET /telemetry/{session_key}/positions` | Position changes | OpenF1 |
| `GET /telemetry/{session_key}/intervals` | Gaps to the leader | OpenF1 |
| `GET /telemetry/{session_key}/laps` | Lap times; optional `driver_number` | OpenF1 |
| `GET /telemetry/{session_key}/car-data` | Speed, throttle, brake; optional `driver_number` | OpenF1 |
| `GET /telemetry/{session_key}/pit-stops` | Pit stops | OpenF1 |
| `GET /telemetry/{session_key}/stints` | Tyre stints | OpenF1 |

OpenF1 years start at 2023.
`{session_key}` is an OpenF1 number or `latest`. These responses keep the
provider's own field names.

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
| 500 | Unexpected database error |
| 502 | An external F1 provider returned an error |
| 503 | PostgreSQL cannot be reached |
