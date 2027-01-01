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

## 19. Let PostgreSQL ignore accents in searches

PostgreSQL has a ready-made function, `unaccent`, that turns "Pérez" into "Perez".
The search uses it on both the name and the typed text, so nothing extra is stored
and drivers, constructors and circuits all share one small function.

## 20. Count careers in Python

The career endpoints load the results of one driver or constructor and count them in
a simple loop. This is easier to read than one large SQL query. Ferrari has the most,
about 2,500 results, and is still answered in well under a second. The number of races can differ by one or two from other
websites, because sources disagree on when a race counts as started.

## 21. Keep the source's constructor names

For some older cars the source lists each engine as its own constructor, for example
"McLaren" and "McLaren-Ford". F1 Hub shows them the same way and does not add them
together, so a team's total can be lower than on websites that combine them.

## 22. Show a race tab only when the race has that data

Qualifying, sprint and pit stops exist only for some years. The race page asks for
all three and leaves out the tabs that would be empty, so no list of years has to be
kept in the code.

## 23. Group pit stops by driver

The API returns pit stops in the order they happened. The page shows them next to
each driver in finishing order, because that makes strategies easy to compare.

## 24. Build the circuit page from the results endpoint

The page asks for all winners at a circuit, with the same endpoint that gives the
season calendar its winners. One extra filter was simpler than a new endpoint. The
page counts the wins itself, from at most about 75 rows.

## 25. Take the schedule from OpenF1 and store it

At the end of 2026 Jolpica had no 2027 calendar, but OpenF1 already had every session.
The importer saves the schedule in PostgreSQL, so the homepage also works when OpenF1
does not answer. The schedule has its own table, because a new season in `races`
would look like the newest season on every other page, without any results.

## 26. Do not call anything live

The countdown only knows the planned start. When that time has passed, the page says
that the race should have started. It cannot know about a delay.

## 27. Read finished sessions from OpenF1, without storing them

The Race Control page asks OpenF1 each time. This needs no new tables and no import.
The cost: the page does not work when OpenF1 is down, and all visitors share its limit
of 30 requests a minute. Opening one session needs four or five. That is fine for
development, but a public website needs a short memory for these answers (Stage 10).

## 28. Leave blue flags out of the message list

One race had 46 blue flags in 163 messages. They hide safety cars and penalties, so the
page leaves them out and says how many there were. The API still returns all of them.

## 29. Show all points scored, and say when the official total is lower

The points chart adds up race and sprint points. For drivers this equals the official
standings in every season from 1991. Before that only the best results counted: in 1988
Prost scored 105 points and Senna 94, but Senna was champion. Teams differ until 1978,
and in 2007 (McLaren) and 2020 (Racing Point), when points were taken away. The page
explains this whenever a total differs.

## 30. One coral line, the others grey

The design has three colours, so the charts do not give every driver a colour. The
champion is coral, the others are grey with their name at the end of the line, and
pointing at the chart shows all values. A table below the charts lists the numbers.

## 31. Calculate analytics when they are asked for

Nothing is stored. The slowest season takes less than 0.1 seconds, so a table with
ready-made statistics would only add something that can become outdated.

## 32. Records include everyone level with tenth place

Clark and Lauda both have 25 wins, in tenth place. A list of exactly ten would leave
one of them out by chance. Drivers with the same number also share a place: 1, 1, 3.
They are in alphabetical order.

## 33. Records count the same way as the profiles

A record and a profile must never show two different numbers, so both use the same
rules: a withdrawn car did not take part, and a shared car counts once. All 82 records
were compared with the profiles, and all were equal.

## 34. Bars made with CSS on the History page

A bar behind a number needs one line of CSS. ECharts would make the page load a large
library, and names inside a chart cannot be links.

## 35. Compare two drivers instead of showing all

Twenty lines with lap times cannot be read, and the design has three colours. Two
drivers fit: coral and cream. One request loads the laps of everyone (about 280 kB), so
choosing another driver needs no new request to OpenF1.

## 36. Leave out laps that are more than 10% slower

A pit stop or a red flag can make a lap take minutes, and then all other laps look the
same. In two races that were checked, 91% and 96% of the laps are within the limit. The
line has a gap where a lap is left out, and the page says why.

## 37. Name each tyre with a letter

Formula 1 uses five colours for tyres, but this design has three. A letter in each bar
(S, M, H, I, W) also works for people who cannot tell the colours apart.

## 38. No speed data for now

One driver's speed, throttle and brake in one race is about 3.8 MB and took 5 seconds.
The API has it, but no page uses it.

## 39. The menu search uses the lists that already exist

The API could already search drivers, teams and circuits, so the results page asks those
three and needs no new endpoint. A season is found by its year. Each group shows twelve
results in alphabetical order and links to its list page for the rest.

## 40. A list page has the same options as the API

`/drivers?nationality=British&sort_by=date_of_birth` means the same on the website and in
the API, so the page passes its address on without translating it. The back button, links
and page numbers keep the search, filter and order.

## 41. Connect races and OpenF1 sessions by date

Jolpica and OpenF1 number races differently, and some names differ too. A race and a
session belong together when they are less than three days apart. This was right for all
93 races and 495 sessions from 2023 to 2026. It needs no new column in the database.

## 42. No user accounts

All data is public and every page works without a login. Accounts would mean keeping
other people's passwords safe, sending emails for forgotten ones, and much more code. So
Stage 9 is skipped. The website can only read, which also makes it safer.

## 43. Remember OpenF1 answers for ten minutes

OpenF1 allows 30 requests a minute for all visitors together, and one session page needs
six. The backend keeps the last 100 answers in a dictionary, so the second visitor waits
7 to 40 ms instead of a second. Finished sessions do not change. A new session can appear
up to ten minutes late. Redis would do the same, but needs another server.

## 44. The menu stays on the screen only when it is one row

On a wide screen the menu stays visible, which helps on long tables. On tablets and phones
it has two rows and would cover too much of the page, so there it scrolls away.

## 45. The browser tab title is set by the page header

`usePageTitle` is called in the few components that show the large title, so new pages get
a tab title without extra work. The title in `index.html` stays for link previews, which
do not run JavaScript.

## 46. Count races, wins and podiums in one function

The rules for old seasons are easy to get wrong: a shared car counts once, and a
withdrawn car did not take part. `count_results` in `career_service.py` is the only place
that has them. The profiles, the records and the season charts all use it.

## 47. The address of a request is also its name

TanStack Query needs a name for every answer it remembers. We use the address, such as
`/races/23/results`. Two requests can then never get the same name by mistake, and
`useData` in `services/api.ts` is the only function that a new request needs.

## 48. Tests open the real addresses of the website

`renderPage` uses the routes of `app/router.tsx`, so a test also finds a wrong route. The
menu is part of every page in the tests, as it is for visitors.

## 49. Limit requests with a counter in memory

Each visitor can send 120 requests a minute, which is about 17 new pages, and 20 to OpenF1.
A `Counter` holds the numbers and is emptied every minute. This works because there is one
backend process. With several, each would count on its own, and Redis would be needed.
People who share an internet address, for example at a school, also share the limit.

## 50. The website gets a database user that can only read

If someone finds a hole in the website, PostgreSQL still refuses every change. No new
setting is needed: the website and the import use the same `DATABASE_URL` setting with a
different user. The password is never in the SQL file, because that file is in Git.

## 51. A strict list of what the browser may load

The Content-Security-Policy allows only our own scripts, and styles and fonts from Google
Fonts. Texts may come from Wikipedia and pictures from Wikimedia, where its photos are. A
script that someone manages to add to a page does not run. Style attributes stay
allowed, because the chart library writes them. The list is in `frontend/vercel.json`, and
`npm run preview` tests it before the website is online.

## 52. Neon, Render and Vercel

Each part of the project gets the service that fits it: Neon for PostgreSQL, Render for
FastAPI and Vercel for the website. All three have a free plan. Render's own free database
stops after 30 days, so it is not used. The price of a free backend is that it sleeps
after 15 quiet minutes and needs about a minute to wake up.

Vercel forwards `/api` to Render. The browser sees one address, so the website needs no
setting for the address of the API, and no other website may use the API in a browser.

## 53. The online database is a copy

The import and the migrations run only on our own computer. `pg_dump` and `pg_restore` then
copy everything to Neon in about two seconds on a test server. The same commands work for
the first copy and for every update, and nobody online needs a user that can change data.

## 54. The online database sorts like English

Neon sorts by character code, which puts "AFM" before "Adams" and "d'Ambrosio" after
"Zorzi". The database is therefore created with ICU, a library that knows the alphabet of
each language. The code stays the same.

## 55. No photos, but a link to Wikipedia

Our sources have no pictures. Photos of drivers belong to someone, and each free picture on
Wikipedia has its own licence and author that we would have to show. The profiles and the
circuit pages link to Wikipedia instead. The addresses were already in the database. Maps
of the circuits came later, see decision 59, and photos with their licence, see decision 61.

## 56. A pole position is the first place on the grid

Qualifying results begin in 1994, but the starting grid is known since 1950. Whoever was
fastest in qualifying can also get a penalty and start further back. So a pole counts for
whoever started first. This gives the known numbers: Hamilton 104 until 2025, Schumacher
68, Senna 65. In nine races until 1964 the source gives first place to two or three
drivers, mostly because they shared the car. Each of them gets that pole.

Fastest laps are in the source since 2004. The profile of an older driver says "Unknown"
instead of 0.

## 57. The comparison is chosen in two steps, from the lists that exist

A menu with 886 drivers is hard to use on a phone. The page uses the same search and list
as the Drivers page, first for one name and then for the other. The address holds both, so
a comparison can be shared. It needs no new endpoint: it loads the two profiles.

There is no chart of points, because a win gave 8 points in 1950 and gives 25 today. The
charts show the place in the championship and the wins, which mean the same in every year.
The table also says which part of all races was won, because careers were much shorter.

## 58. The Trends tab loads the chart library, the rest of History does not

Decision 34 keeps ECharts away from the History page. The trends are lines over 77 years,
which CSS cannot draw. React's `lazy` loads the library only when that tab opens.

## 59. Circuit maps are files, made from an open collection and real car positions

The shapes come from [f1-circuits-svg](https://github.com/julesr0y/f1-circuits-svg), which
may be used with a credit (CC BY 4.0). It has all 78 circuits in 160 layouts, with the years
of each one, so a race of 1955 shows the Monza of 1955.

A shape never changes, so it does not need the database or the API. `tools/build_circuit_maps.py`
writes one small file per layout, and the website loads only the ones on the screen.

The start line, the direction and the DRS zones come from the car positions of OpenF1. The
script divides the fastest lap and the shape into 400 equal steps, tries each step as the
start in both directions, and keeps the best match. The start line that the collection has
itself was up to 317 metres away from the real one.

What we do not know is left out: circuits that were last used before 2023 are only a shape,
and DRS zones exist from 2023 to 2025, because the rules of 2026 ended DRS. There are no
turn numbers: MultiViewer has them, but without a licence that says we may use them.

## 60. Texts: our own sentences, and introductions from Wikipedia

A website with only tables says little to somebody who is new to Formula 1. There are three
kinds of text, each made in the simplest way that stays true:

- **Sentences from our own numbers**, such as who won a season and how close it was.
  `seasonText.ts` and `careerStory.ts` build them, so they are right after every import.
- **Introductions of drivers, teams, circuits, seasons and races** come from Wikipedia. The
  browser of the visitor loads them directly, so they need no import, no table and no new
  endpoint. The licence (CC BY-SA 4.0) asks for a credit, which is below each text. If
  Wikipedia does not answer, only the link is left.
- **Written by us**: the story of Formula 1, the explanations and the text on the homepage.

Results in the story were compared with our database. The rest was checked with
[the rule changes of F1's history](https://www.formula1.com/en/latest/article/the-key-regulation-changes-in-f1-history-and-the-teams-that-nailed-them.2iq8c5E6S1HOffT5PBLl6i),
[the guide to the rules of 2026](https://www.formula1.com/en/latest/article/the-beginners-guide-to-the-2026-regulations.6j0tS0hrHG2T01tpmK6XYz),
[qualifying in 2026](https://www.the-race.com/formula-1/how-does-f1-qualifying-work-2026/),
[the sprint](https://www.planetf1.com/news/f1-sprint-format-rules-explained),
[the tyres](https://www.planetf1.com/features/f1-tyres-compounds-rules-explained),
[the flags](https://www.formula1.com/en/latest/article/the-beginners-guide-to-f1-flags.T5DqOqbWI6S4Va8Y5yMld),
[refuelling](https://www.motorsport.com/f1/news/why-was-refuelling-banned-in-f1/10555079/),
[the youngest champion](https://www.aljazeera.com/amp/sports/2026/11/2/kimi-antonelli-becomes-formula-ones-youngest-world-champion-in-mexico-city)
and the Wikipedia articles about the people and cars.

## 61. Photos of drivers from Wikipedia, with the photographer

This replaces the first half of decision 55. Wikipedia can name the photographer and the
licence of each photo, so the website shows both below it. Like the texts, the photos are
loaded by the browser and are not stored by us. Only photos that are free to use are asked for.

The main picture of an article is not always the driver. All 878 articles were checked: 562
have a free picture, and the ones with only a car or other people were all wide. So wide
pictures are left out, which leaves 433 drivers with a photo. Of the 36 champions only Mike
Hawthorn has none.

## 62. GitHub runs the import every Monday

The website must get new results while our computer is off. Render's free server sleeps
without visitors, so it cannot keep a timetable. GitHub can start a job at a fixed time, is
free for public repositories and already has the code.

The job runs the same command as on our computer, `python -m app.importer`, only with the
address of the online database. That address is a secret on GitHub, and the job has no right
to change the repository. It imports the whole newest season each time, so a result that was
corrected later is also corrected on the website. Only pit stops are not read again.

Monday is late enough for a race on Sunday evening in America. Neon now gets new results
before our own database does, so an old copy must not be written over it.

## 63. One placeholder, and two kinds of errors

Every part that loads shows the same four grey bars with a short text. Bars in the exact
shape of every page would be more code for a moment that is usually short.

A page tells two problems apart. When the API answers 404 or 422, the address is wrong, so the
page says that it does not exist. Any other problem can pass, so there is a "Try again" button.
It only asks again for the parts that failed, which saves requests to OpenF1.

An open page never asks for its data again by itself. The data changes once a week, and a
failed request in the background would replace a page that somebody is reading with an error.
