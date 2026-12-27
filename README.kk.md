<p align="center">
  <img src="docs/assets/cover-kk.png" width="100%" alt="ÜYDE · Бір үй. Ортақ тәртіп.">
</p>
<p align="center">
  <a href="README.md"><img src="docs/assets/en.png" alt="English" height="32"></a> &nbsp; <a href="README.kk.md"><img src="docs/assets/kksel.png" alt="Қазақша" height="32"></a> &nbsp; <a href="README.ru.md"><img src="docs/assets/ru.png" alt="Русский" height="32"></a>
</p>

<h1 align="center">ÜYDE</h1>

<p align="center">ÜYDE бір үйде тұратын адамдарға үй жұмысын кезектесіп істеуге, ортақ тізіммен сауда жасауға және өзара есеп жүргізуге көмектеседі.</p>

<p align="center">
  <a href="https://uyde-home.onrender.com"><img src="docs/assets/demo-kk.png" height="44" alt="Демоны ашу"></a>
</p>

<p align="center">
  <a href="#inside">Сайт көрінісі</a> &nbsp; · &nbsp; <a href="#start">Іске қосу</a> &nbsp; · &nbsp; <a href="#architecture">Архитектура</a> &nbsp; · &nbsp; <a href="#api">REST API</a> &nbsp; · &nbsp; <a href="#examples">Мысалдар</a> &nbsp; · &nbsp; <a href="#team">Команда</a>
</p>

**Екі адаммен байқап көріңіз.** Үй құрып, **Үй** бөлімінен шақыру кодын көшіріңіз. Демоны браузердің жеке терезесінде ашып, сол кодпен басқа атпен қосылыңыз. Бір терезеде міндет қосып, екіншісінде **Кезек** бөліміне қайта кіріңіз.

> Үйлер, сессиялар мен сатып алулар сервер жадында сақталады. Сервер қайта қосылғанда немесе жаңа нұсқа жарияланғанда олар өшеді. Ашық демода сынақ деректерін қолданыңыз.

<a name="inside"></a>

## Сайт көрінісі

<table>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/home.png"><img src="docs/assets/home.png" width="100%" alt="Басты бет · бүгінгі кезек"></a><br><strong>Басты бет · бүгінгі кезек</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/chores.png"><img src="docs/assets/chores.png" width="100%" alt="Міндеттер · кесте мен кезек"></a><br><strong>Міндеттер · кесте мен кезек</strong></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/shopping.png"><img src="docs/assets/shopping.png" width="100%" alt="Дүкен · төрт зат қалды"></a><br><strong>Дүкен · төрт зат қалды</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/expenses.png"><img src="docs/assets/expenses.png" width="100%" alt="Шығын · кім кімге қанша қарыз"></a><br><strong>Шығын · кім кімге қанша қарыз</strong></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/stats.png"><img src="docs/assets/stats.png" width="100%" alt="Статистика · осы ай"></a><br><strong>Статистика · осы ай</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/holiday.png"><img src="docs/assets/holiday.png" width="100%" alt="Қысқы режим · қар мен шамдар"></a><br><strong>Қысқы режим · қар мен шамдар</strong></td>
  </tr>
</table>

<a name="features"></a>

## Мүмкіндіктер

- **Бір үйде болыңыз.** Шақыру кодымен қосылыңыз, атыңызды өзгертіңіз және бір сессияда бірнеше үй арасында ауысыңыз.
- **Кезекті бөлісіңіз.** 12 суреттің бірін, алғашқы кезекшіні және қайталану аралығын таңдаңыз. Міндет орындалғанда сервер оны тарихқа жазып, кезекті келесі адамға береді.
- **Бір тізіммен сауда жасаңыз.** Сүтті өзіңіз алатыныңызды белгілеңіз. Жоспар өзгерсе, белгіні алып тастаңыз. Сатып алсаңыз, бағасын бір рет енгізіңіз.
- **Шығынды бөліңіз.** Бір адам үшеуіне 9 000 ₸ төлесе, оның балансы +6 000 ₸ болады. Қалған екеуі 3 000 ₸-ден қарыз. Ақша аудару қолданбадан тыс жасалады.
- **Өзіңізге бейімдеңіз.** Қазақ, орыс немесе ағылшын тілін, негізгі түсті, мәтін өлшемін таңдаңыз. Қысқы режимде шамдарды жағып, батырмаларға жиналған қарды қолмен тазалаңыз.

<a name="tech"></a>

## Технологиялар

| Қабат | Құралдар |
| --- | --- |
| Клиент | HTML, CSS, JavaScript, Fetch API |
| Графика | Onest, PNG, SVG, Canvas 2D |
| Сервер | Node.js 22.17.0, Express 5.3.0, ES modules |
| Сақтау | Жедел жадтағы массивтер мен сессияларға арналған Map |
| Хостинг | [Render](https://uyde-home.onrender.com) · `main` |

<a name="architecture"></a>

## Архитектура

![GET /api/chores/1 · Browser → Express → Router → Controller ↔ Model](docs/assets/request.png)

1. Клиент `GET /api/chores/1` сұрауын сессия cookie мәнімен жібереді. [app.js](server/src/app.js) журнал жүргізуді іске қосып, JSON мен статикалық файлдарды өңдеу қабаттарынан кейін үй мүшесін тексереді.
2. [Router](server/src/routes/chores.routes.js) `/:id` жолын табады. [validateId](server/src/middleware/validateId.js) мәнді оң бүтін санға айналдырады немесе `400` қайтарады.
3. [Контроллер](server/src/controllers/chores.controller.js) `find(req.home.id, req.id)` функциясын шақырады. [Модель](server/src/models/chore.model.js) массивтен екі ID бойынша іздейді. Контроллер міндетті `200` кодымен немесе қате хабарын `404` кодымен жібереді.
4. Жауап жіберілгенде журналға әдіс, URL, статус және миллисекундпен өлшенген уақыт жазылады. Соңғы өңдеуші ішкі қатенің техникалық мәліметтерін клиентке шығармайды.

<a name="start"></a>

## Іске қосу

**Node.js 22.17.0** және npm арқылы тексерілді. Терминалда мына командаларды орындаңыз.

```sh
git clone https://github.com/Mikosh001/uyde.git
cd uyde/server
npm ci
npm run dev
```

Браузерде [localhost:3000](http://localhost:3000) ашыңыз. Репозиторий бұрын жүктелсе, `server/` бумасына өтіп, соңғы екі команданы орындаңыз. Файл өзгергенде сервер қайта қосылмасын десеңіз, `npm start` қолданыңыз. Портты өзгерту үшін іске қосар алдында PowerShell ішінде `$env:PORT = "4000"` деп жазыңыз.

Express бір порттан `client/` бетін де, `/api` сұрауларын да өңдейді. Сайтты жоғарыдағы HTTP мекенжайы арқылы ашыңыз. `index.html` файлын тікелей ашсаңыз, сервермен байланыс орнамайды.

> **Деректер** — Үйлер, сессиялар мен сатып алулар сервер жадында сақталады. Сервер қайта қосылғанда немесе жаңа нұсқа жарияланғанда олар өшеді. Ашық демода сынақ деректерін қолданыңыз.

<a name="test"></a>

## Тексеру

Оқшау серверде 46 HTTP тексерісі өтті. Басқа үйдегі жазбаға қол жеткізу, бір затты екі адамның белгілеуі және сатып алуды қайталау тексерілді. Қате өңдеушіге бөлек сынақта жасанды қате беріп, `500` жауабын тексердік. Үш бөлек браузер сессиясында үйге қосылудан шығынды бөлуге дейінгі әрекеттер жергілікті серверде де, Render-де де өтті. Сынақтар бөлек құралмен орындалды. Төмендегі екі қатені көру үшін жаңа үйдегі **Кезек** бөлімінде ID бойынша `abc` және `999999` деп іздеңіз.

<table>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/error400.png"><img src="docs/assets/error400.png" width="100%" alt="400 · ID форматы қате"></a><br><strong>400 · ID форматы қате</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/error404.png"><img src="docs/assets/error404.png" width="100%" alt="404 · міндет табылмады"></a><br><strong>404 · міндет табылмады</strong></td>
  </tr>
</table>

<a name="api"></a>

## REST API

Алдымен үй құрыңыз немесе код арқылы қосылыңыз. Браузер `uyde` сессиясын cookie файлында сақтайды. curl қолдансаңыз, cookie мәнін `-c` арқылы сақтап, `-b` арқылы жіберіңіз. Сүзгі URL ішінде беріледі. Сұрау денесінің форматы — `application/json`.

| Әдіс | Жол | Дене немесе параметр | Сәтті жауап | Қателер |
| --- | --- | --- | --- | --- |
| `POST` | `/api/homes` | `title`, `name` | `201` | 400 |
| `POST` | `/api/homes/join` | `code`, `name` | `201` | 400, 404 |
| `GET` | `/api/homes/current` | — | `200` | 401 |
| `PATCH` | `/api/homes/current` | Бір өріс `title`, `name`, `addMember`, `homeId` | `200` | 400, 401, 404 |
| `DELETE` | `/api/session` | — | `204` | — |
| `GET` | `/api/chores` | Міндетті емес `?assigneeId=1` | `200` | 400, 401 |
| `GET` | `/api/chores/history` | — | `200` | 401 |
| `GET` | `/api/chores/:id` | — | `200` | 400, 401, 404 |
| `POST` | `/api/chores` | `title`, `assigneeId`, `date`, `period`, `iconKey` | `201` | 400, 401 |
| `PATCH` | `/api/chores/:id` | Өзгерген өрістер немесе `completed: true` + `date` | `200` | 400, 401, 404 |
| `DELETE` | `/api/chores/:id` | — | `204` | 400, 401, 404 |
| `GET` | `/api/items` | — | `200` | 401 |
| `POST` | `/api/items` | `title` | `201` | 400, 401, 409 |
| `PATCH` | `/api/items/:id` | `title` немесе `action` (`claim`, `release`, `buy` + `amount`) | `200` | 400, 401, 404, 409 |
| `DELETE` | `/api/items/:id` | — | `204` | 400, 401, 404 |
| `GET` | `/api/expenses` | — | `200` | 401 |
| `POST` | `/api/expenses` | `title`, `amount`, `payerId`, `people`, `date` | `201` | 400, 401 |
| `PATCH` | `/api/expenses/:id` | Өзгерген өрістер | `200` | 400, 401, 404 |
| `DELETE` | `/api/expenses/:id` | — | `204` | 400, 401, 404 |

- `:id` оң бүтін сан болуы керек. ID форматы қате болса `400`, белсенді үйде ондай жазба болмаса `404` қайтады. Қорғалған жолдарға сессиясыз кірсеңіз `401` шығады.
- Күнді `YYYY-MM-DD` форматында беріңіз. Бір реттік міндетке `period` мәні `0`, қайталанатын міндетке `1`, `2` немесе `7` күн қойылады. Орындалғанын белгілеу үшін жоспарланған күнін дәл жіберіңіз.
- Соманы теңгемен оң бүтін сан түрінде жазыңыз. `people` ішінде бір адамды екі рет көрсетпеңіз. Затты сатып алмас бұрын оны өз атыңызға белгілеңіз. Шығын қоспау үшін `amount: null` жіберіңіз. Тізімдегі затты қайталау немесе басқа адам алған затты өзіңізге белгілеу `409` қайтарады.
- `204` жауабының денесі бос. JSON қатесіне `400`, белгісіз жолға `404`, ал сервердегі күтпеген қатеге қысқа JSON хабарымен `500` қайтады.

**`iconKey`** — `cook`, `dish`, `clean`, `trash`, `wash`, `vacuum`, `mop`, `basket`, `plant`, `iron`, `bed`, `other`.

<a name="examples"></a>

## Мысалдар

Жергілікті серверді жаңадан іске қосып, екінші терминалда Git Bash немесе Bash ашыңыз. Жаңа жазбалар қосылған сайын ID өсіп отырады.

### 1. Үй құру

```sh
base=http://localhost:3000/api
jar=$(mktemp)
curl -sS -w '\n' -c "$jar" -H 'Content-Type: application/json' -d '{"title":"Flat 24","name":"Ari"}' "$base/homes"
```

**201 Created**

```json
{"id":1}
```

### 2. Қайталанатын міндет қосу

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

### 3. Сүзгіні және екі қатені тексеріп, жүйеден шығу

```sh
curl -sS -w '\n' -b "$jar" "$base/chores?assigneeId=1"
curl -sS -i -w '\n' -b "$jar" "$base/chores/abc"
curl -sS -i -w '\n' -b "$jar" "$base/chores/999999"
curl -sS -i -w '\n' -X DELETE -b "$jar" "$base/session"
rm -f "$jar"
```

| Енгізілген мән | HTTP | JSON |
| --- | --- | --- |
| `abc` | 400 | `{"message":"ID must be a positive integer"}` |
| `999999` | 404 | `{"message":"Chore not found"}` |

<a name="layout"></a>

## Жоба құрылымы

| Бума | Міндеті |
| --- | --- |
| `client/` | Бастапқы бет — `index.html` |
| `client/assets/` | Onest қарпі, логотип және `tasks/` ішіндегі суреттер |
| `client/css/` | Бет құрылымы, батырмалар мен қысқы безендіру |
| `client/js/` | Беттер, күй, аудармалар мен fetch сұраулары |
| `server/` | npm командалары, тәуелділік нұсқалары және API нұсқаулығы |
| `server/src/` | `app.js` Express қолданбасын құрып, экспорттайды. `server.js` портты таңдап, серверді іске қосады. |
| `server/src/routes/` | HTTP әдісі мен жолын тиісті функцияға бағыттайды |
| `server/src/controllers/` | Операцияны тексеріп, HTTP жауабын жібереді |
| `server/src/models/` | Үй деректерін сақтайды, кезек пен сатып алуды басқарады |
| `server/src/middleware/` | Сұрауды журналға жазады, сессия мен ID мәнін тексереді, қателерді өңдейді |
| `docs/assets/` | README мұқабалары, тіл батырмалары, сызба мен скриншоттар |

<a name="team"></a>

## Команда

| Аты-жөні | GitHub | Жауапкершілігі |
| --- | --- | --- |
| Beimzhan Otegen | [@PactusOs](https://github.com/PactusOs) | **Топ жетекшісі.** Express баптауы, сұраулар журналы, қателер, шақыру коды, сессиялар мен маршруттарды біріктіру. |
| Meiirbek Berdibek | [@Mikosh001](https://github.com/Mikosh001) | Интерфейс, аударма, fetch, ID тексеру, міндеттерді басқару, сүзгі, тарих және кезек ауыстыру. |
| Aslan Sabyr | [@Asikxz008](https://github.com/Asikxz008) | Сатып алу тізімі, затты өзіне белгілеу және босату, сатып алуды тіркеу мен ортақ шығындарды басқару. |

---

[Сервер нұсқаулығы](server/README.md) · [MIT](LICENSE) · [GitHub](https://github.com/Mikosh001/uyde)
