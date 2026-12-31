# Database

PostgreSQL 19, database `f1_hub`.

## Relationships

```mermaid
erDiagram
    seasons ||--o{ races : contains
    circuits ||--o{ races : hosts
    races ||--o{ race_results : has
    drivers ||--o{ race_results : earns
    constructors ||--o{ race_results : earns
    races ||--o{ sprint_results : has
    races ||--o{ qualifying_results : has
    races ||--o{ pit_stops : has
    seasons ||--o{ driver_standings : has
    seasons ||--o{ constructor_standings : has
    drivers ||--o{ driver_standings : earns
    constructors ||--o{ constructor_standings : earns

    seasons {
        int id PK
        int year UK
        datetime last_imported_at
    }
    circuits {
        int id PK
        string circuit_ref UK
        string name
        string country
    }
    races {
        int id PK
        int season_id FK
        int circuit_id FK
        int round
        string name
        date race_date
        time race_time "UTC"
    }
    drivers {
        int id PK
        string driver_ref UK
        string code "not unique"
        string forename
        string surname
        date date_of_birth
    }
    constructors {
        int id PK
        string constructor_ref UK
        string name
    }
    race_results {
        int id PK
        int race_id FK
        int driver_id FK
        int constructor_id FK
        int car_number
        int finishing_position
        decimal points
    }
```

The diagram shows the main tables and columns. `app/models/` has the full list.
Some links are left out to keep it readable: sprint results, qualifying results
and pit stops also refer to a driver, and the first two to a constructor.

| Table | One row is |
|---|---|
| `race_results` | One driver's result in a Grand Prix |
| `sprint_results` | One driver's result in a sprint (from 2021) |
| `qualifying_results` | One driver's qualifying position and lap times (from 1994) |
| `pit_stops` | One pit stop (from 2011) |
| `driver_standings` | A driver's official place in a season |
| `constructor_standings` | A constructor's official place in a season (from 1958) |
| `scheduled_sessions` | One planned session, such as qualifying. Not linked to other tables |
| `import_runs` | One import of one kind of data. Not linked to other tables |

`race_results` is the centre of the design: each row links one race, one driver
and one constructor. That is why a driver's team is not stored on the driver:
drivers change teams, and the results record who they drove for each time.

## Rules

| Rule | Reason |
|---|---|
| `*_ref` columns are unique | They are the provider's IDs, so an import can recognise existing rows |
| One race per season and round | Stops the same race being imported twice |
| One result per race, driver **and car number** | In the 1950s drivers swapped cars mid-race. At Argentina 1955, Farina finished 2nd in car 12 and 3rd in car 10 |
| Driver `code` is **not** unique | Six codes are shared, such as VER (Verstappen, Vergne) and MSC (both Schumachers) |
| `points` is a decimal | Shared drives split points, such as 1.33 |
| Deleting a race deletes its results, qualifying and pit stops | A race removed from the calendar must not leave rows behind |
| Foreign keys are indexed | PostgreSQL does not do this by itself, and "all results for a driver" needs it |

## Reading the data correctly

- `finishing_position` is the classification order, and retired drivers have one
  too. `position_text` shows what happened: `R` means retired, `D` disqualified.
- `grid_position` 0 means a start from the pit lane, or no start at all.
- Drivers who withdrew or did not qualify can also have a row. `status` says so.
- **Use the standings tables for championship points.** Adding up results is not
  always right: before 1991 only a driver's best results counted, and sprint
  points are in their own table.
- A sprint win is not a Grand Prix win, which is why sprints have their own table.
- `position` in the standings is empty for unranked entries, such as Schumacher
  in 1997 and McLaren in 2007, who were excluded.
- `position_text` is `W` for a withdrawn car. With no laps completed, the driver did
  not take part, so it does not count as a race in their career.
- A driver's `constructor_id` in the standings is the team of their last race that
  season. Many drivers raced for several teams in one year.
- Qualifying is complete from 2003. Jolpica has none for 83 races between 1994 and
  2002.
- Q1, Q2 and Q3 in their present form began in 2006. Most earlier races have one
  time for each driver, stored in `q1_time`.
- The Miami Grand Prix of 2025 has qualifying positions but no times, because the
  source has none.
- The Belgian Grand Prix of 2021 has no pit stops: it ran only behind the safety car.
- `duration_seconds` of a pit stop is the time in the pit lane. Values of many
  minutes are races stopped with a red flag.
- Drivers who shared a car each have a row with the same car number and position.
- Race times are UTC. Older races have a date but no time.
- Jolpica has no circuit altitude, so that column is empty.

## Migrations

A migration is a recorded change to the tables, so every copy of the database
can be brought to the same state. Run these from `backend`.

Apply all migrations:

```powershell
.venv\Scripts\python.exe -m alembic upgrade head
```

After changing a model, create a migration, then **read it before applying it**:

```powershell
.venv\Scripts\python.exe -m alembic revision --autogenerate -m "describe the change"
```

| Migration | Change |
|---|---|
| `d86a61d040da` | Creates the six tables |
| `2e7dd29b6a61` | Corrects the rules above to fit real F1 data |
| `83b82473a9e9` | Adds `import_runs` and `seasons.last_imported_at` |
| `19ba2f332b69` | Adds sprints, qualifying, standings and pit stops |
| `5c0f7d2a9b14` | Adds PostgreSQL's `unaccent` function, used by the search |
| `06876500371b` | Adds the planned sessions |

## Users

The import and the migrations use the owner of the tables. A website that is online uses
`f1_hub_reader`, which can only read. `migrations/read_only_user.sql` creates it, see
[Deployment](DEPLOYMENT.md). On your own computer the owner is enough.

## Tables still needed

These will be added with the feature that uses them, not in advance:

- Stage 9: users and favourites
