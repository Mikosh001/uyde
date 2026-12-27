<p align="center">
  <img src="docs/assets/cover-ru.png" width="100%" alt="ÜYDE · Один дом. Общий порядок.">
</p>
<p align="center">
  <a href="README.md"><img src="docs/assets/en.png" alt="English" height="32"></a> &nbsp; <a href="README.kk.md"><img src="docs/assets/kk.png" alt="Қазақша" height="32"></a> &nbsp; <a href="README.ru.md"><img src="docs/assets/rusel.png" alt="Русский" height="32"></a>
</p>

<h1 align="center">ÜYDE</h1>

<p align="center">ÜYDE помогает соседям по квартире распределять домашние дела, вести общий список покупок и видеть, кто кому сколько должен.</p>

<p align="center">
  <a href="https://uyde-home.onrender.com"><img src="docs/assets/demo-ru.png" height="44" alt="Открыть демо"></a>
</p>

<p align="center">
  <a href="#inside">Обзор</a> &nbsp; · &nbsp; <a href="#start">Быстрый старт</a> &nbsp; · &nbsp; <a href="#architecture">Архитектура</a> &nbsp; · &nbsp; <a href="#api">REST API</a> &nbsp; · &nbsp; <a href="#examples">Примеры</a> &nbsp; · &nbsp; <a href="#team">Команда</a>
</p>

**Попробуйте вдвоём.** Создайте дом и скопируйте код приглашения в разделе **Дом**. Откройте демо в приватном окне, введите код и другое имя. Добавьте дело в первом окне и заново откройте раздел **Задачи** во втором.

> Дома, сессии и покупки хранятся в памяти сервера. При перезапуске или новом развёртывании они исчезают. В публичном демо используйте вымышленные данные.

<a name="inside"></a>

## Обзор

<table>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/home.png"><img src="docs/assets/home.png" width="100%" alt="Главная · кто сегодня дежурит"></a><br><strong>Главная · кто сегодня дежурит</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/chores.png"><img src="docs/assets/chores.png" width="100%" alt="Задачи · график и очерёдность"></a><br><strong>Задачи · график и очерёдность</strong></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/shopping.png"><img src="docs/assets/shopping.png" width="100%" alt="Покупки · осталось четыре позиции"></a><br><strong>Покупки · осталось четыре позиции</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/expenses.png"><img src="docs/assets/expenses.png" width="100%" alt="Расходы · кто кому должен"></a><br><strong>Расходы · кто кому должен</strong></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/stats.png"><img src="docs/assets/stats.png" width="100%" alt="Статистика · текущий месяц"></a><br><strong>Статистика · текущий месяц</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/holiday.png"><img src="docs/assets/holiday.png" width="100%" alt="Зимняя тема · снег и огни"></a><br><strong>Зимняя тема · снег и огни</strong></td>
  </tr>
</table>

<a name="features"></a>

## Возможности

- **Живите в одном доме.** Входите по коду, меняйте имя и переключайтесь между домами в одной сессии.
- **Дежурьте по очереди.** Выберите одну из 12 картинок, первого ответственного и интервал повторения. После выполнения сервер сохранит запись в истории и передаст очередь следующему жильцу.
- **Ходите за покупками вместе.** Закрепите молоко за собой. Если планы изменились, освободите позицию. После покупки введите цену один раз.
- **Делите чек.** Если один человек заплатил 9 000 ₸ за троих, его баланс составит +6 000 ₸. Каждый из двух соседей должен ему по 3 000 ₸. Приложение ведёт учёт без перевода денег.
- **Настройте интерфейс.** Выберите казахский, русский или английский язык, цвет и размер текста. В зимнем режиме включите огни и смахните снег с кнопок.

<a name="tech"></a>

## Технологии

| Слой | Реализация |
| --- | --- |
| Клиент | HTML, CSS, JavaScript, Fetch API |
| Графика | Onest, PNG, SVG, Canvas 2D |
| Сервер | Node.js 22.17.0, Express 5.3.0, ES modules |
| Хранение | Массивы в памяти и Map для сессий |
| Хостинг | [Render](https://uyde-home.onrender.com) · `main` |

<a name="architecture"></a>

## Архитектура

![GET /api/chores/1 · Browser → Express → Router → Controller ↔ Model](docs/assets/request.png)

1. Клиент отправляет `GET /api/chores/1` с cookie сессии. [app.js](server/src/app.js) включает журнал, разбирает JSON, проверяет статические файлы и определяет участника дома.
2. [Маршрутизатор](server/src/routes/chores.routes.js) выбирает `/:id`. [validateId](server/src/middleware/validateId.js) преобразует значение в положительное целое число или возвращает `400`.
3. [Контроллер](server/src/controllers/chores.controller.js) вызывает `find(req.home.id, req.id)`. [Модель](server/src/models/chore.model.js) ищет запись по двум ID. Контроллер отправляет задачу с кодом `200` или сообщение с кодом `404`.
4. После отправки ответа журнал фиксирует метод, URL, статус и время в миллисекундах. Последний обработчик скрывает стек вызовов при внутренних ошибках.

<a name="start"></a>

## Быстрый старт

Проверено с **Node.js 22.17.0** и npm. Выполните команды в терминале.

```sh
git clone https://github.com/Mikosh001/uyde.git
cd uyde/server
npm ci
npm run dev
```

Откройте [localhost:3000](http://localhost:3000). Если репозиторий уже скачан, перейдите в `server/` и выполните последние две команды. Для запуска без отслеживания файлов используйте `npm start`. Чтобы сменить порт, перед запуском в PowerShell выполните `$env:PORT = "4000"`.

Express обслуживает `client/` и `/api` на одном порту. Открывайте сайт по HTTP. Если открыть `index.html` как файл, браузер не подключится к серверу.

> **Хранение данных** — Дома, сессии и покупки хранятся в памяти сервера. При перезапуске или новом развёртывании они исчезают. В публичном демо используйте вымышленные данные.

<a name="test"></a>

## Проверка

На изолированном сервере прошли 46 HTTP-проверок, включая доступ к данным другого дома, конфликт за одну позицию и повторную покупку. Отдельно передали исключение обработчику и проверили ответ `500`. Три независимых сеанса браузера прошли сценарий от создания дома до разделения расходов локально и на Render. Проверки запускались внешним инструментом. Для воспроизведения ошибок откройте **Задачи** в новом доме и по очереди найдите по ID `abc` и `999999`.

<table>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/error400.png"><img src="docs/assets/error400.png" width="100%" alt="400 · неверный формат ID"></a><br><strong>400 · неверный формат ID</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/error404.png"><img src="docs/assets/error404.png" width="100%" alt="404 · задача не найдена"></a><br><strong>404 · задача не найдена</strong></td>
  </tr>
</table>

<a name="api"></a>

## REST API

Сначала создайте дом или присоединитесь по коду. Браузер сохраняет сессию в cookie `uyde`. В curl сохраните cookie с помощью `-c` и передавайте через `-b`. Фильтр указывается в URL. Тело запроса отправляйте в формате `application/json`.

| Метод | Путь | Тело или параметр | Успех | Ошибки |
| --- | --- | --- | --- | --- |
| `POST` | `/api/homes` | `title`, `name` | `201` | 400 |
| `POST` | `/api/homes/join` | `code`, `name` | `201` | 400, 404 |
| `GET` | `/api/homes/current` | — | `200` | 401 |
| `PATCH` | `/api/homes/current` | Одно поле `title`, `name`, `addMember`, `homeId` | `200` | 400, 401, 404 |
| `DELETE` | `/api/session` | — | `204` | — |
| `GET` | `/api/chores` | По желанию `?assigneeId=1` | `200` | 400, 401 |
| `GET` | `/api/chores/history` | — | `200` | 401 |
| `GET` | `/api/chores/:id` | — | `200` | 400, 401, 404 |
| `POST` | `/api/chores` | `title`, `assigneeId`, `date`, `period`, `iconKey` | `201` | 400, 401 |
| `PATCH` | `/api/chores/:id` | Изменённые поля или `completed: true` + `date` | `200` | 400, 401, 404 |
| `DELETE` | `/api/chores/:id` | — | `204` | 400, 401, 404 |
| `GET` | `/api/items` | — | `200` | 401 |
| `POST` | `/api/items` | `title` | `201` | 400, 401, 409 |
| `PATCH` | `/api/items/:id` | `title` или `action` (`claim`, `release`, `buy` + `amount`) | `200` | 400, 401, 404, 409 |
| `DELETE` | `/api/items/:id` | — | `204` | 400, 401, 404 |
| `GET` | `/api/expenses` | — | `200` | 401 |
| `POST` | `/api/expenses` | `title`, `amount`, `payerId`, `people`, `date` | `201` | 400, 401 |
| `PATCH` | `/api/expenses/:id` | Изменённые поля | `200` | 400, 401, 404 |
| `DELETE` | `/api/expenses/:id` | — | `204` | 400, 401, 404 |

- `:id` — целое положительное число. Неверный формат даёт `400`, отсутствие записи в активном доме — `404`. Для защищённых запросов без активной сессии сервер возвращает `401`.
- Дата должна существовать и иметь формат `YYYY-MM-DD`. Для разового дела задайте `period` равным `0`, для повторяющегося укажите интервал в днях `1`, `2` или `7`. При завершении передайте текущую плановую дату.
- Сумма указывается целым положительным числом в тенге. ID в `people` не должны повторяться. Сначала закрепите покупку за собой. Чтобы не создавать расход, отправьте `amount: null`. Дубликат в списке или попытка занять уже закреплённую позицию дают `409`.
- Ответ `204` пуст. Некорректный JSON даёт `400`, неизвестный путь — `404`, непредвиденная ошибка сервера — `500` с общим сообщением в JSON.

**`iconKey`** — `cook`, `dish`, `clean`, `trash`, `wash`, `vacuum`, `mop`, `basket`, `plant`, `iron`, `bed`, `other`.

<a name="examples"></a>

## Примеры

Откройте Git Bash или Bash во втором терминале. Пример рассчитан на только что запущенный локальный сервер. При добавлении записей ID растут.

### 1. Создать дом

```sh
base=http://localhost:3000/api
jar=$(mktemp)
curl -sS -w '\n' -c "$jar" -H 'Content-Type: application/json' -d '{"title":"Flat 24","name":"Ari"}' "$base/homes"
```

**201 Created**

```json
{"id":1}
```

### 2. Добавить повторяющееся дело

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

### 3. Применить фильтр, проверить две ошибки и выйти

```sh
curl -sS -w '\n' -b "$jar" "$base/chores?assigneeId=1"
curl -sS -i -w '\n' -b "$jar" "$base/chores/abc"
curl -sS -i -w '\n' -b "$jar" "$base/chores/999999"
curl -sS -i -w '\n' -X DELETE -b "$jar" "$base/session"
rm -f "$jar"
```

| Ввод | HTTP | JSON |
| --- | --- | --- |
| `abc` | 400 | `{"message":"ID must be a positive integer"}` |
| `999999` | 404 | `{"message":"Chore not found"}` |

<a name="layout"></a>

## Структура проекта

| Папка | Назначение |
| --- | --- |
| `client/` | Входная страница `index.html` |
| `client/assets/` | Шрифт Onest, логотип и иллюстрации в `tasks/` |
| `client/css/` | Макет, элементы управления и зимняя тема |
| `client/js/` | Экраны, состояние, переводы и запросы fetch |
| `server/` | Команды npm, зафиксированные версии пакетов и описание API |
| `server/src/` | `app.js` создаёт и экспортирует приложение Express. `server.js` выбирает порт и запускает сервер. |
| `server/src/routes/` | Связывают методы HTTP и пути с обработчиками |
| `server/src/controllers/` | Проверяют операцию и отправляют HTTP-ответ |
| `server/src/models/` | Хранят данные домов, меняют дежурных и регистрируют покупки |
| `server/src/middleware/` | Журнал запросов, проверка сессии и ID, обработка ошибок |
| `docs/assets/` | Обложки, кнопки выбора языка, схема и скриншоты README |

<a name="team"></a>

## Команда

| Имя | GitHub | Вклад |
| --- | --- | --- |
| Beimzhan Otegen | [@PactusOs](https://github.com/PactusOs) | **Руководитель.** Настройка Express, журнал запросов, ошибки, коды приглашений, сессии и подключение маршрутов. |
| Meiirbek Berdibek | [@Mikosh001](https://github.com/Mikosh001) | Интерфейс, переводы, fetch, проверка ID, операции с делами, фильтр, история и смена дежурного. |
| Aslan Sabyr | [@Asikxz008](https://github.com/Asikxz008) | Список покупок, закрепление и освобождение позиции, регистрация покупки и операции с расходами. |

---

[Серверная документация](server/README.md) · [MIT](LICENSE) · [GitHub](https://github.com/Mikosh001/uyde)
