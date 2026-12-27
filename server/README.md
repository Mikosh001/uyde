# ÜYDE · Express API

ÜYDE helps housemates take turns with chores, shop from one list and see who owes whom.

[English](../README.md#api) · [Қазақша](../README.kk.md#api) · [Русский](../README.ru.md#api) · [Live demo](https://uyde-home.onrender.com)

| Name | GitHub | Contributions |
| --- | --- | --- |
| Beimzhan Otegen | [@PactusOs](https://github.com/PactusOs) | **Team lead.** Express setup, logger, errors, invite codes, sessions and route integration. |
| Meiirbek Berdibek | [@Mikosh001](https://github.com/Mikosh001) | Client UI, translations, fetch integration, ID validation, chore CRUD, filtering, history and rotation. |
| Aslan Sabyr | [@Asikxz008](https://github.com/Asikxz008) | Shopping list, claim and release rules, purchases and shared expense CRUD. |

## Quick start

Tested with **Node.js 22.17.0** and npm. Run the following from a terminal.

```sh
git clone https://github.com/Mikosh001/uyde.git
cd uyde/server
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). If you already have the repository, go straight to `server/` and run the last two commands. Use `npm start` to run without file watching. To change the port in PowerShell, set `$env:PORT = "4000"` before starting the server.

Express serves `client/` and `/api` on the same port. Open the HTTP address above. Opening `index.html` directly skips the server.

> **Storage** — Homes, sessions and purchases live in server memory. Restarting or redeploying clears them. Use sample data in the public demo.

## Project structure

| Folder | Purpose |
| --- | --- |
| `client/` | Entry point in `index.html` |
| `client/assets/` | Onest, app mark and chore illustrations in `tasks/` |
| `client/css/` | Layout, controls and winter styles |
| `client/js/` | Views, state, translations and the fetch client |
| `server/` | npm scripts, lockfile and API guide |
| `server/src/` | `app.js` builds and exports Express. `server.js` selects the port and listens. |
| `server/src/routes/` | Connect HTTP methods and paths to handlers |
| `server/src/controllers/` | Validate each operation and send the HTTP response |
| `server/src/models/` | Store household data and implement rotation and purchases |
| `server/src/middleware/` | Log requests, resolve sessions, validate IDs and handle errors |
| `docs/assets/` | README covers, language buttons, diagrams and screenshots |

## Request path

![GET /api/chores/1](../docs/assets/request.png)

1. The client calls `GET /api/chores/1` with its session cookie. [app.js](src/app.js) runs the logger, JSON parser and static file middleware before checking membership.
2. The [router](src/routes/chores.routes.js) matches `/:id`. [validateId](src/middleware/validateId.js) converts the path value to a positive integer or sends `400`.
3. The [controller](src/controllers/chores.controller.js) calls `find(req.home.id, req.id)`. The [model](src/models/chore.model.js) checks both IDs in the chores array. The controller returns the record with `200` or a message with `404`.
4. The logger records method, URL, status and elapsed milliseconds when the response finishes. The last middleware handles unexpected errors without exposing the stack trace.

## REST API

Create or join a home first. The browser keeps the `uyde` session cookie. With curl, save the cookie with `-c` and send it with `-b`. The list filter belongs in the query string. Send request bodies as `application/json`.

| Method | Path | Body or query | Success | Errors |
| --- | --- | --- | --- | --- |
| `POST` | `/api/homes` | `title`, `name` | `201` | 400 |
| `POST` | `/api/homes/join` | `code`, `name` | `201` | 400, 404 |
| `GET` | `/api/homes/current` | — | `200` | 401 |
| `PATCH` | `/api/homes/current` | One of `title`, `name`, `addMember`, `homeId` | `200` | 400, 401, 404 |
| `DELETE` | `/api/session` | — | `204` | — |
| `GET` | `/api/chores` | Optional `?assigneeId=1` | `200` | 400, 401 |
| `GET` | `/api/chores/history` | — | `200` | 401 |
| `GET` | `/api/chores/:id` | — | `200` | 400, 401, 404 |
| `POST` | `/api/chores` | `title`, `assigneeId`, `date`, `period`, `iconKey` | `201` | 400, 401 |
| `PATCH` | `/api/chores/:id` | Changed fields or `completed: true` + `date` | `200` | 400, 401, 404 |
| `DELETE` | `/api/chores/:id` | — | `204` | 400, 401, 404 |
| `GET` | `/api/items` | — | `200` | 401 |
| `POST` | `/api/items` | `title` | `201` | 400, 401, 409 |
| `PATCH` | `/api/items/:id` | `title` or `action` (`claim`, `release`, `buy` + `amount`) | `200` | 400, 401, 404, 409 |
| `DELETE` | `/api/items/:id` | — | `204` | 400, 401, 404 |
| `GET` | `/api/expenses` | — | `200` | 401 |
| `POST` | `/api/expenses` | `title`, `amount`, `payerId`, `people`, `date` | `201` | 400, 401 |
| `PATCH` | `/api/expenses/:id` | Changed fields | `200` | 400, 401, 404 |
| `DELETE` | `/api/expenses/:id` | — | `204` | 400, 401, 404 |

- `:id` is a positive integer. A bad ID returns `400`. A valid ID outside the active home returns `404`. A missing or expired session returns `401` on protected routes.
- Use real dates in `YYYY-MM-DD` format. Set `period` to `0` for a one-time chore or `1`, `2` or `7` for a repeating interval in days. Completing a chore requires its current planned date.
- Use positive whole tenge and distinct member IDs in `people`. Claim an item before buying it. Send `amount: null` to skip recording an expense. A duplicate open item or an unavailable claim returns `409`.
- A `204` response is empty. Malformed JSON returns `400`, unknown routes return `404` and unexpected server errors return `500` with a generic JSON message.

**`iconKey`** — `cook`, `dish`, `clean`, `trash`, `wash`, `vacuum`, `mop`, `basket`, `plant`, `iron`, `bed`, `other`.

## Examples

Run this in a second terminal using Git Bash or Bash. The examples assume a freshly started local server. IDs increase as new records are added.

### 1. Create a home

```sh
base=http://localhost:3000/api
jar=$(mktemp)
curl -sS -w '\n' -c "$jar" -H 'Content-Type: application/json' -d '{"title":"Flat 24","name":"Ari"}' "$base/homes"
```

**201 Created**

```json
{"id":1}
```

### 2. Add a recurring chore

```sh
curl -sS -w '\n' -b "$jar" -H 'Content-Type: application/json' -d '{"title":"Cook dinner","assigneeId":1,"date":"2026-12-27","period":1,"iconKey":"cook"}' "$base/chores"
```

**201 Created**

```json
{
  "title": "Cook dinner",
  "assigneeId": 1,
  "date": "2026-12-27",
  "period": 1,
  "iconKey": "cook",
  "id": 1,
  "homeId": 1
}
```

### 3. Filter, check two errors and sign out

```sh
curl -sS -w '\n' -b "$jar" "$base/chores?assigneeId=1"
curl -sS -i -w '\n' -b "$jar" "$base/chores/abc"
curl -sS -i -w '\n' -b "$jar" "$base/chores/999999"
curl -sS -i -w '\n' -X DELETE -b "$jar" "$base/session"
rm -f "$jar"
```

| Input | HTTP | JSON |
| --- | --- | --- |
| `abc` | 400 | `{"message":"ID must be a positive integer"}` |
| `999999` | 404 | `{"message":"Chore not found"}` |
