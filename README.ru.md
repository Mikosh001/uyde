<p align="center">
  <img src="docs/assets/cover-ru.png" width="100%" alt="ÜYDE · Один дом. Общий порядок.">
</p>
<p align="center">
  <a href="README.md"><img src="docs/assets/en.png" alt="English" height="32"></a> &nbsp; <a href="README.kk.md"><img src="docs/assets/kk.png" alt="Қазақша" height="32"></a> &nbsp; <a href="README.ru.md"><img src="docs/assets/rusel.png" alt="Русский" height="32"></a>
</p>

<h1 align="center">ÜYDE</h1>

<p align="center">ÜYDE помогает соседям по квартире распределять домашние дела, вести общий список покупок и видеть, кто кому сколько должен.</p>

<p align="center">
  <a href="http://localhost:3000"><img src="docs/assets/demo-ru.png" height="44" alt="Открыть демо"></a>
</p>

<p align="center">
  <a href="#inside">Обзор</a> &nbsp; · &nbsp; <a href="#start">Быстрый старт</a> &nbsp; · &nbsp; <a href="#architecture">Архитектура</a> &nbsp; · &nbsp; <a href="#api">REST API</a> &nbsp; · &nbsp; <a href="#examples">Примеры</a> &nbsp; · &nbsp; <a href="#team">Команда</a>
</p>

**Попробуйте вдвоём.** Создайте дом и скопируйте код приглашения в разделе **Дом**. Откройте демо в приватном окне, введите код и другое имя. Добавьте дело в первом окне и заново откройте раздел **Задачи** во втором.

> Данные домов, сессий и покупок сохраняются в PostgreSQL. Код для входа в демонстрационный дом — `ASTANA24`.

<a name="inside"></a>

## Обзор

<table>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/home.png"><img src="docs/assets/home.png" width="100%" alt="Главная · кто сегодня дежурит"></a><br><strong>Главная · кто сегодня дежурит</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/chores.png"><img src="docs/assets/chores.png" width="100%" alt="Задачи · график и очерёдность"></a><br><strong>Задачи · график и очерёдность</strong></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/shopping.png"><img src="docs/assets/shopping.png" width="100%" alt="Покупки · общий список"></a><br><strong>Покупки · общий список</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/expenses.png"><img src="docs/assets/expenses.png" width="100%" alt="Расходы · кто кому должен"></a><br><strong>Расходы · кто кому должен</strong></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/stats.png"><img src="docs/assets/stats.png" width="100%" alt="Статистика · текущий месяц"></a><br><strong>Статистика · текущий месяц</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/holiday.png"><img src="docs/assets/holiday.png" width="100%" alt="Зимняя тема · снег и огни"></a><br><strong>Зимняя тема · снег и огни</strong></td>
  </tr>
</table>

На главной странице видны текущий дежурный и погода в Астане. Задачи выводятся по пять на странице. Фильтр **Мои** показывает ваши задачи. Задачу также можно найти по ID.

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
| Сервер | Node.js 22.17+, Express 5.3.0, ES modules |
| Хранение | PostgreSQL 18 · восемь таблиц · общий пул `pg` |

<a name="architecture"></a>

## Данные и архитектура

Браузер передаёт cookie `uyde`. Express проверяет активный дом и передаёт запрос контроллеру. Модель выполняет параметризованные SQL-запросы и получает имя исполнителя из таблицы жильцов. Сервис погоды ждёт ответа [Open-Meteo](https://open-meteo.com/) до пяти секунд.

![База данных · ÜYDE](docs/assets/household-er.png)

<a name="start"></a>

## Запуск

Начните с [инструкции по настройке сервера](server/README.md#run-locally). Создайте пустую базу UTF-8, один раз загрузите [схему](server/db/schema.sql) и [начальные данные](server/db/seed.sql). Настройте `server/.env` по [образцу](server/.env.example).

```sh
cd server
npm ci
npm run dev
```

Откройте [localhost:3000](http://localhost:3000) и войдите в дом `ASTANA24` или `CAMPUS25`. Перезапустите Express и обновите страницу, чтобы проверить сохранение сессии и записей.

<a name="test"></a>

## Проверка

2 января 2027 года Newman 6.2.3 проверил версию `36ea99e` на чистой базе PostgreSQL 18.1. Для 22 маршрутов выполнены 50 запросов и 90 проверок за 3,369 секунды без ошибок. Проверены и ожидаемые ответы `400`, `401`, `404` и `409`.

<a name="api"></a>

## REST API

[22 маршрута, поля запросов и коды ответов](server/README.md#api) · [Команда Newman и результаты](server/README.md#postman-and-newman) · [Коллекция Postman](server/postman/Uyde.postman_collection.json)

<a name="examples"></a>

## Примеры

Выполните запросы после входа в дом. В начальном наборе `ASTANA24` шесть задач. На второй странице одна задача. При поиске по ID имя исполнителя возвращается в поле `assigneeName`.

```http
GET /api/chores?page=2&limit=5
GET /api/chores/1
GET /api/weather/astana
```

<a name="layout"></a>

## Структура проекта

| Папка | Назначение |
| --- | --- |
| `client/` | Входная страница `index.html` |
| `client/assets/` | Шрифт Onest, логотип и иллюстрации в `tasks/` |
| `client/css/` | Макет, элементы управления и зимняя тема |
| `client/js/` | Экраны, состояние, переводы и запросы fetch |
| `server/` | Команды npm, зафиксированные версии пакетов и описание API |
| `server/db/` | Схема и начальные данные |
| `server/postman/` | Запросы и проверки API |
| `server/src/` | `app.js` создаёт и экспортирует приложение Express. `server.js` выбирает порт и запускает сервер. |
| `server/src/routes/` | Связывают методы HTTP и пути с обработчиками |
| `server/src/controllers/` | Проверяют операцию и отправляют HTTP-ответ |
| `server/src/models/` | Хранят данные домов, меняют дежурных и регистрируют покупки |
| `server/src/middleware/` | Журнал запросов, проверка сессии и ID, обработка ошибок |
| `docs/assets/` | Обложки, кнопки выбора языка, схема и скриншоты README |

<a name="team"></a>

## Команда

| Имя | GitHub | Область проверки |
| --- | --- | --- |
| Beimzhan Otegen | [@PactusOs](https://github.com/PactusOs) | Схема базы, начальные данные, пул подключений, сессии и интеграция Express. |
| Meiirbek Berdibek | [@Mikosh001](https://github.com/Mikosh001) | Запросы задач, разбивка по страницам, история, погода и клиент на трёх языках. |
| Aslan Sabyr | [@Asikxz008](https://github.com/Asikxz008) | Покупки, транзакции оплаты, участники чеков, Postman и инструкция по серверу. |

---

[Серверная документация](server/README.md) · [MIT](LICENSE) · [GitHub](https://github.com/Mikosh001/uyde)
