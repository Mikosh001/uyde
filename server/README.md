# ÜYDE · Express and PostgreSQL

ÜYDE lets housemates rotate chores, coordinate purchases and split expenses. Express serves the client and the API on the same port.

[English](../README.md) · [Қазақша](../README.kk.md) · [Русский](../README.ru.md) · [Schema](db/schema.sql) · [Seed data](db/seed.sql) · [Postman collection](postman/Uyde.postman_collection.json)

| Team member | Review area |
| --- | --- |
| [Beimzhan Otegen](https://github.com/PactusOs) | Database, seed data, connection pool, household sessions and Express integration |
| [Meiirbek Berdibek](https://github.com/Mikosh001) | Chores, pagination, history, weather and the client |
| [Aslan Sabyr](https://github.com/Asikxz008) | Shopping, expenses, receipt participants and API checks |

## Run locally

Use Node.js 22.17 or later, npm and PostgreSQL 18. The shopping index uses PostgreSQL's `unicode` collation to compare titles such as `СҮТ` and `сүт` without regard to case.

Start PostgreSQL and run the setup from `server/`. Use a role with permission to create a database. On Windows, add the PostgreSQL `bin` directory to your terminal's PATH if `createdb` and `psql` are unavailable. Replace `postgres` with your local role.

```sh
npm ci
createdb -U postgres -E UTF8 -T template0 uyde
psql -U postgres -d uyde -v ON_ERROR_STOP=1 -f db/schema.sql
psql -U postgres -d uyde -v ON_ERROR_STOP=1 -f db/seed.sql
```

Run the two SQL files once, in order, on a fresh database. The seed relies on the first generated IDs. For an existing installation, keep the database and start Express directly.

Copy [the environment template](.env.example) to `.env` with `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` in Bash. Set `DATABASE_URL` to your database URI. The template uses example credentials. URL-encode special characters in the password. Keep `.env` local.

```sh
npm start
```

Use `npm run dev` for file watching. The default HTTP port is 3000. Open [localhost:3000](http://localhost:3000) and join `ASTANA24` or `CAMPUS25` with a display name. The first home starts with six chores and the second with one. Restart Express and refresh the same browser to check that the session and data persist.

## Database

![Eight tables and their relationships](../docs/assets/household-er.png)

[db.js](src/db.js) creates a shared `pg.Pool`. Queries bind parameters such as `$1` and `$2` separately from the SQL. Composite foreign keys keep assignees, claimants, payers and participants in their own household. Each receipt has one `expense_people` row per participant. Deleting a receipt removes those rows. Completed turns stay in `chore_history` after the chore is deleted.

Purchases and completed turns lock the selected row with `FOR UPDATE`. A transaction commits the related writes together or rolls them back. The connection returns to the pool when the operation finishes.

## API

Send JSON bodies with `Content-Type: application/json`. Creating or joining a home sets the HttpOnly `uyde` cookie. All other routes require that session. The active household comes from the session.

| Method | Path | Body or query | Success | Errors |
| --- | --- | --- | --- | --- |
| Method | Path | Body or query | Success | Errors |
| --- | --- | --- | --- | --- |
| `POST` | `/api/homes` | `title`, `name` | `201` | 400 |
| `POST` | `/api/homes/join` | `code`, `name` | `201` | 400, 404 |
| `GET` | `/api/homes/current` | — | `200` | 401 |
| `PATCH` | `/api/homes/current` | One of `title`, `name`, `addMember`, `homeId` | `200` | 400, 401, 404 |
| `DELETE` | `/api/session` | — | `204` | 401 |
| `GET` | `/api/chores` | Optional `page`, `limit`, `assigneeId` | `200` | 400, 401 |
| `GET` | `/api/chores/history` | — | `200` | 401 |
| `GET` | `/api/chores/:id` | — | `200` | 400, 401, 404 |
| `POST` | `/api/chores` | `title`, `assigneeId`, `date`, `period`, `iconKey` | `201` | 400, 401 |
| `PATCH` | `/api/chores/:id` | Any of `title`, `assigneeId`, `date`, `period`, `iconKey` or `completed: true` with `date` | `200` | 400, 401, 404 |
| `DELETE` | `/api/chores/:id` | — | `204` | 400, 401, 404 |
| `GET` | `/api/items` | — | `200` | 401 |
| `GET` | `/api/items/:id` | — | `200` | 400, 401, 404 |
| `POST` | `/api/items` | `title` | `201` | 400, 401, 409 |
| `PATCH` | `/api/items/:id` | `title` or `action` set to `claim`, `release` or `buy` with `amount` | `200` | 400, 401, 404, 409 |
| `DELETE` | `/api/items/:id` | — | `204` | 400, 401, 404 |
| `GET` | `/api/expenses` | — | `200` | 401 |
| `GET` | `/api/expenses/:id` | — | `200` | 400, 401, 404 |
| `POST` | `/api/expenses` | `title`, `amount`, `payerId`, `people`, `date` | `201` | 400, 401 |
| `PATCH` | `/api/expenses/:id` | Any of `title`, `amount`, `payerId`, `people`, `date` | `200` | 400, 401, 404 |
| `DELETE` | `/api/expenses/:id` | — | `204` | 400, 401, 404 |
| `GET` | `/api/weather/astana` | — | `200` | 401, 502 |
Every successful POST returns `201` with an ID and a `Location` header. Both home endpoints point to `/api/homes/current`. A successful DELETE returns `204` with an empty body. Errors have the form `{"message":"..."}`.

- Use positive integer IDs up to `2147483647`. Invalid IDs and malformed JSON return `400`. Missing records and records in another home return `404`. A missing or expired session returns `401`.
- PostgreSQL foreign key violations (`23503`) return `400`. Unique conflicts (`23505`) return `409`. Unexpected failures return `500` with a generic message.
- Send dates as `YYYY-MM-DD`. Use `period: 0` for a one-time chore or `1`, `2` or `7` for the interval in days. To complete a turn, send `completed: true` with the current due date. A stale date returns `400`.
- Valid `iconKey` values are `cook`, `dish`, `clean`, `trash`, `wash`, `vacuum`, `mop`, `basket`, `plant`, `iron`, `bed` and `other`.
- Claim an item before buying it. A paid purchase creates one receipt shared by the household. Send `amount: null` to record the purchase without a receipt. Duplicate open titles and unavailable claims return `409`.
- Use positive whole tenge and a nonempty list of distinct member IDs in `people`. An invalid participant returns `400` and leaves the saved receipt intact.

### Chore pages

`GET /api/chores?page=2&limit=5` returns `{data, page, limit, total}`. On a fresh `ASTANA24` home the second page contains one row and `total` is six. Results are ordered by due date and ID. The optional `assigneeId` filter applies before counting.

Providing either paging parameter enables paging. The default page is 1, the default limit is 10 and the maximum limit is 100. Omitting both returns the matching chores as an array. The detail route joins members and includes `assigneeName`. Express matches `/api/chores/history` before `/api/chores/:id`.

### Weather

`GET /api/weather/astana` returns numeric `temperatureC` and `windKmh` fields from [Open-Meteo](https://open-meteo.com/). It requires internet access. A timeout after five seconds, a failed upstream response or invalid data returns `502`. The dashboard remains usable.

## PowerShell example

Use a second terminal while the server is running. PowerShell retains the cookie in the `demo` web session.

```powershell
$base = 'http://localhost:3000/api'
Invoke-RestMethod -Method Post -Uri "$base/homes" -ContentType 'application/json' -Body '{"title":"Flat","name":"Ali"}' -SessionVariable demo
Invoke-RestMethod -Uri "$base/chores?page=1&limit=5" -WebSession $demo
```

The first request creates a home. The second returns `200` and an empty page for that home.

```json
{"data":[],"page":1,"limit":5,"total":0}
```

## Postman and Newman

Import the [collection](postman/Uyde.postman_collection.json) and run folders `01` through `05` in order, with cookies enabled. Set `baseUrl` to the server origin without `/api` or a trailing slash. The collection creates a separate test household and stores the generated IDs. Use a test database.

From the repository root, run the complete collection against the running server.

```sh
npx --yes newman@6.2.3 run server/postman/Uyde.postman_collection.json --env-var baseUrl=http://localhost:3000
```

On 2 January 2027, the run against [36ea99e](https://github.com/Mikosh001/uyde/commit/36ea99e10eb61be41541b6e6517dca8a44041448) used Node.js 26.15.0, npm 11.21.3 and PostgreSQL 18.1 on a fresh UTF-8 database.

| Routes | Requests | Assertions | Failures | Duration |
| ---: | ---: | ---: | ---: | ---: |
| 22 | 50 | 90 | 0 | 3.369 s |

The collection checks expected error responses as well as successful ones. The missing member returned `400`, duplicate milk returned `409` and the live Astana weather request returned `200`.
