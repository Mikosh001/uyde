<p align="center">
  <img src="docs/assets/cover-en.png" width="100%" alt="ÜYDE · One home. Shared routines.">
</p>
<p align="center">
  <a href="README.md"><img src="docs/assets/ensel.png" alt="English" height="32"></a> &nbsp; <a href="README.kk.md"><img src="docs/assets/kk.png" alt="Қазақша" height="32"></a> &nbsp; <a href="README.ru.md"><img src="docs/assets/ru.png" alt="Русский" height="32"></a>
</p>

<h1 align="center">ÜYDE</h1>

<p align="center">ÜYDE helps housemates take turns with chores, shop from one list and see who owes whom.</p>

<p align="center">
  <a href="https://uyde-home.onrender.com"><img src="docs/assets/demo-en.png" height="44" alt="Open live demo"></a>
</p>

<p align="center">
  <a href="#inside">A look inside</a> &nbsp; · &nbsp; <a href="#start">Quick start</a> &nbsp; · &nbsp; <a href="#architecture">Architecture</a> &nbsp; · &nbsp; <a href="#api">REST API</a> &nbsp; · &nbsp; <a href="#examples">Examples</a> &nbsp; · &nbsp; <a href="#team">Team</a>
</p>

**Try it with two people.** Create a house and copy its invite code from **House**. Open the demo in a private window, join with the code and pick another name. Add a chore in one window, then return to **Chores** in the other.

> Homes, sessions and purchases live in server memory. Restarting or redeploying clears them. Use sample data in the public demo.

<a name="inside"></a>

## A look inside

<table>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/home.png"><img src="docs/assets/home.png" width="100%" alt="Home · today’s turn"></a><br><strong>Home · today’s turn</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/chores.png"><img src="docs/assets/chores.png" width="100%" alt="Chores · schedule and rotation"></a><br><strong>Chores · schedule and rotation</strong></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/shopping.png"><img src="docs/assets/shopping.png" width="100%" alt="Shopping · four items left"></a><br><strong>Shopping · four items left</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/expenses.png"><img src="docs/assets/expenses.png" width="100%" alt="Expenses · who owes whom"></a><br><strong>Expenses · who owes whom</strong></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/stats.png"><img src="docs/assets/stats.png" width="100%" alt="Statistics · this month"></a><br><strong>Statistics · this month</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/holiday.png"><img src="docs/assets/holiday.png" width="100%" alt="Winter · optional snow and lights"></a><br><strong>Winter · optional snow and lights</strong></td>
  </tr>
</table>

<a name="features"></a>

## What you can do

- **Share a home.** Join by invite code, change your display name and switch between homes in one session.
- **Rotate chores.** Pick one of 12 illustrations, choose the first person and set a repeat interval. On completion, the server saves the result and passes the next turn to the next member.
- **Shop together.** Claim milk before leaving for the store. Release it if plans change, or mark it bought and enter the price once.
- **Split a receipt.** If one person pays 9,000 ₸ for three, their balance is +6,000 ₸. The other two each owe 3,000 ₸. ÜYDE records balances without transferring money.
- **Personalise the screen.** Choose Kazakh, Russian or English, set the accent colour and text size, or switch on winter lights and brush snow off the buttons.

<a name="tech"></a>

## Technology

| Layer | Implementation |
| --- | --- |
| Client | HTML, CSS, JavaScript, Fetch API |
| Visuals | Onest, PNG, SVG, Canvas 2D |
| Server | Node.js 22.17.0, Express 5.3.0, ES modules |
| Storage | In-memory arrays and a session Map |
| Hosting | [Render](https://uyde-home.onrender.com) · `main` |

<a name="architecture"></a>

## Architecture

![GET /api/chores/1 · Browser → Express → Router → Controller ↔ Model](docs/assets/request.png)

1. The client calls `GET /api/chores/1` with its session cookie. [app.js](server/src/app.js) runs the logger, JSON parser and static file middleware before checking membership.
2. The [router](server/src/routes/chores.routes.js) matches `/:id`. [validateId](server/src/middleware/validateId.js) converts the path value to a positive integer or sends `400`.
3. The [controller](server/src/controllers/chores.controller.js) calls `find(req.home.id, req.id)`. The [model](server/src/models/chore.model.js) checks both IDs in the chores array. The controller returns the record with `200` or a message with `404`.
4. The logger records method, URL, status and elapsed milliseconds when the response finishes. The last middleware handles unexpected errors without exposing the stack trace.

<a name="start"></a>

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

<a name="test"></a>

## Verification

We ran 46 HTTP checks against an isolated server, including cross-household reads, duplicate claims and repeat purchases. A separate test passed an exception to the error handler and checked its `500` response. Three independent browser sessions also completed the household workflow locally and on Render. The checks used an external test harness. To reproduce the two screenshots, open **Chores**, then search by ID for `abc` and `999999` in a new home.

<table>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/error400.png"><img src="docs/assets/error400.png" width="100%" alt="400 · invalid ID"></a><br><strong>400 · invalid ID</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/error404.png"><img src="docs/assets/error404.png" width="100%" alt="404 · no matching chore"></a><br><strong>404 · no matching chore</strong></td>
  </tr>
</table>

<a name="api"></a>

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

<a name="examples"></a>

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

<a name="layout"></a>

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

<a name="team"></a>

## Team

| Name | GitHub | Contributions |
| --- | --- | --- |
| Beimzhan Otegen | [@PactusOs](https://github.com/PactusOs) | **Team lead.** Express setup, logger, errors, invite codes, sessions and route integration. |
| Meiirbek Berdibek | [@Mikosh001](https://github.com/Mikosh001) | Client UI, translations, fetch integration, ID validation, chore CRUD, filtering, history and rotation. |
| Aslan Sabyr | [@Asikxz008](https://github.com/Asikxz008) | Shopping list, claim and release rules, purchases and shared expense CRUD. |

---

[Server guide](server/README.md) · [MIT](LICENSE) · [GitHub](https://github.com/Mikosh001/uyde)
