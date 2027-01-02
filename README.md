<p align="center">
  <img src="docs/assets/cover-en.png" width="100%" alt="ÜYDE · One home. Shared routines.">
</p>
<p align="center">
  <a href="README.md"><img src="docs/assets/ensel.png" alt="English" height="32"></a> &nbsp; <a href="README.kk.md"><img src="docs/assets/kk.png" alt="Қазақша" height="32"></a> &nbsp; <a href="README.ru.md"><img src="docs/assets/ru.png" alt="Русский" height="32"></a>
</p>

<h1 align="center">ÜYDE</h1>

<p align="center">ÜYDE helps housemates take turns with chores, shop from one list and see who owes whom.</p>

<p align="center">
  <a href="http://localhost:3000"><img src="docs/assets/demo-en.png" height="44" alt="Open local demo"></a>
</p>

<p align="center">
  <a href="#inside">A look inside</a> &nbsp; · &nbsp; <a href="#start">Quick start</a> &nbsp; · &nbsp; <a href="#architecture">Architecture</a> &nbsp; · &nbsp; <a href="#api">REST API</a> &nbsp; · &nbsp; <a href="#examples">Examples</a> &nbsp; · &nbsp; <a href="#team">Team</a>
</p>

**Try it with two people.** Create a house and copy its invite code from **House**. Open the demo in a private window, join with the code and pick another name. Add a chore in one window, then return to **Chores** in the other.

> Homes, sessions and purchases persist in PostgreSQL. Use invitation code `ASTANA24` to try sample data.

<a name="inside"></a>

## A look inside

<table>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/home.png"><img src="docs/assets/home.png" width="100%" alt="Home · today’s turn"></a><br><strong>Home · today’s turn</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/chores.png"><img src="docs/assets/chores.png" width="100%" alt="Chores · schedule and rotation"></a><br><strong>Chores · schedule and rotation</strong></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/shopping.png"><img src="docs/assets/shopping.png" width="100%" alt="Shopping · shared list"></a><br><strong>Shopping · shared list</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/expenses.png"><img src="docs/assets/expenses.png" width="100%" alt="Expenses · who owes whom"></a><br><strong>Expenses · who owes whom</strong></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/stats.png"><img src="docs/assets/stats.png" width="100%" alt="Statistics · this month"></a><br><strong>Statistics · this month</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/holiday.png"><img src="docs/assets/holiday.png" width="100%" alt="Winter · optional snow and lights"></a><br><strong>Winter · optional snow and lights</strong></td>
  </tr>
</table>

The dashboard shows the current turn and Astana weather. Chores appear five at a time. Use **My turn** to filter by assignee or search by ID.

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
| Server | Node.js 22.17+, Express 5.3.0, ES modules |
| Storage | PostgreSQL 18 · eight tables · one shared `pg` pool |

<a name="architecture"></a>

## Storage and architecture

The browser sends the `uyde` cookie. Express checks the active home before passing the request to a controller. The model uses parameterised SQL and joins members to show the assignee’s name. The weather endpoint calls [Open-Meteo](https://open-meteo.com/) with a five-second timeout.

![Database · ÜYDE](docs/assets/household-er.png)

<a name="start"></a>

## Quick start

Read the [server setup](server/README.md#run-locally) before starting. Create a fresh UTF-8 database, load [the schema](server/db/schema.sql) and [sample data](server/db/seed.sql) once, then configure `server/.env` from [the template](server/.env.example).

```sh
cd server
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) and join `ASTANA24` or `CAMPUS25`. Restart Express and reload the page to check that your session and records are still available.

<a name="test"></a>

## Verification

On 2 January 2027, Newman 6.2.3 ran against `36ea99e` on a fresh PostgreSQL 18.1 database. All 50 requests and 90 checks passed in 3.369 seconds across 22 routes. The run included expected `400`, `401`, `404` and `409` responses.

<a name="api"></a>

## REST API

[All 22 routes, request fields and response codes](server/README.md#api) · [Newman command and results](server/README.md#postman-and-newman) · [Postman collection](server/postman/Uyde.postman_collection.json)

<a name="examples"></a>

## Examples

Use a signed-in session. In the initial `ASTANA24` home, page two contains one chore and the total is six. The detail response includes `assigneeName`.

```http
GET /api/chores?page=2&limit=5
GET /api/chores/1
GET /api/weather/astana
```

<a name="layout"></a>

## Project structure

| Folder | Purpose |
| --- | --- |
| `client/` | Entry point in `index.html` |
| `client/assets/` | Onest, app mark and chore illustrations in `tasks/` |
| `client/css/` | Layout, controls and winter styles |
| `client/js/` | Views, state, translations and the fetch client |
| `server/` | npm scripts, lockfile and API guide |
| `server/db/` | Schema and starter data |
| `server/postman/` | API collection and assertions |
| `server/src/` | `app.js` builds and exports Express. `server.js` selects the port and listens. |
| `server/src/routes/` | Connect HTTP methods and paths to handlers |
| `server/src/controllers/` | Validate each operation and send the HTTP response |
| `server/src/models/` | Store household data and implement rotation and purchases |
| `server/src/middleware/` | Log requests, resolve sessions, validate IDs and handle errors |
| `docs/assets/` | README covers, language buttons, diagrams and screenshots |

<a name="team"></a>

## Team

| Name | GitHub | Review area |
| --- | --- | --- |
| Beimzhan Otegen | [@PactusOs](https://github.com/PactusOs) | Database schema, seed data, connection pool, household sessions and Express integration. |
| Meiirbek Berdibek | [@Mikosh001](https://github.com/Mikosh001) | Chore queries, pagination, history, weather and the three-language client. |
| Aslan Sabyr | [@Asikxz008](https://github.com/Asikxz008) | Shopping, purchase transactions, receipt participants, Postman and the server guide. |

---

[Server guide](server/README.md) · [MIT](LICENSE) · [GitHub](https://github.com/Mikosh001/uyde)
