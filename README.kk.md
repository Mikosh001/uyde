<p align="center">
  <img src="docs/assets/cover-kk.png" width="100%" alt="ÜYDE · Бір үй. Ортақ тәртіп.">
</p>
<p align="center">
  <a href="README.md"><img src="docs/assets/en.png" alt="English" height="32"></a> &nbsp; <a href="README.kk.md"><img src="docs/assets/kksel.png" alt="Қазақша" height="32"></a> &nbsp; <a href="README.ru.md"><img src="docs/assets/ru.png" alt="Русский" height="32"></a>
</p>

<h1 align="center">ÜYDE</h1>

<p align="center">ÜYDE бір үйде тұратын адамдарға үй жұмысын кезектесіп істеуге, ортақ тізіммен сауда жасауға және өзара есеп жүргізуге көмектеседі.</p>

<p align="center">
  <a href="http://localhost:3000"><img src="docs/assets/demo-kk.png" height="44" alt="Демоны ашу"></a>
</p>

<p align="center">
  <a href="#inside">Сайт көрінісі</a> &nbsp; · &nbsp; <a href="#start">Іске қосу</a> &nbsp; · &nbsp; <a href="#architecture">Архитектура</a> &nbsp; · &nbsp; <a href="#api">REST API</a> &nbsp; · &nbsp; <a href="#examples">Мысалдар</a> &nbsp; · &nbsp; <a href="#team">Команда</a>
</p>

**Екі адаммен байқап көріңіз.** Үй құрып, **Үй** бөлімінен шақыру кодын көшіріңіз. Демоны браузердің жеке терезесінде ашып, сол кодпен басқа атпен қосылыңыз. Бір терезеде міндет қосып, екіншісінде **Кезек** бөліміне қайта кіріңіз.

> Үй, сессия және сатып алу деректері PostgreSQL базасында сақталады. Дайын үйге кіру коды — `ASTANA24`.

<a name="inside"></a>

## Сайт көрінісі

<table>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/home.png"><img src="docs/assets/home.png" width="100%" alt="Басты бет · бүгінгі кезек"></a><br><strong>Басты бет · бүгінгі кезек</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/chores.png"><img src="docs/assets/chores.png" width="100%" alt="Міндеттер · кесте мен кезек"></a><br><strong>Міндеттер · кесте мен кезек</strong></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/shopping.png"><img src="docs/assets/shopping.png" width="100%" alt="Сатып алу · ортақ тізім"></a><br><strong>Сатып алу · ортақ тізім</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/expenses.png"><img src="docs/assets/expenses.png" width="100%" alt="Шығын · кім кімге қанша қарыз"></a><br><strong>Шығын · кім кімге қанша қарыз</strong></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="docs/assets/stats.png"><img src="docs/assets/stats.png" width="100%" alt="Статистика · осы ай"></a><br><strong>Статистика · осы ай</strong></td>
    <td width="50%" valign="top"><a href="docs/assets/holiday.png"><img src="docs/assets/holiday.png" width="100%" alt="Қысқы режим · қар мен шамдар"></a><br><strong>Қысқы режим · қар мен шамдар</strong></td>
  </tr>
</table>

Басты бетте кезек пен Астананың ауа райы көрсетіледі. Міндеттер әр бетте бесеуден шығады. **Менің кезегім** сүзгісін қолданыңыз немесе міндетті ID арқылы табыңыз.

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
| Сервер | Node.js 22.17+, Express 5.3.0, ES modules |
| Сақтау | PostgreSQL 18 · сегіз кесте · ортақ `pg` пулы |

<a name="architecture"></a>

## Деректер мен архитектура

Браузер `uyde` cookie файлын жібереді. Express белсенді үйді тексеріп, сұрауды контроллерге өткізеді. Модель параметрленген SQL сұрауларын орындайды және орындаушының атын мүшелер кестесінен алады. Ауа райы сервисі [Open-Meteo](https://open-meteo.com/) жауабын бес секундқа дейін күтеді.

![Дерекқор · ÜYDE](docs/assets/household-er.png)

<a name="start"></a>

## Іске қосу

Алдымен [серверді орнату нұсқаулығын](server/README.md#run-locally) оқыңыз. Бос UTF-8 базасын құрып, [кестелер сызбасын](server/db/schema.sql) және [бастапқы деректерді](server/db/seed.sql) бір рет жүктеңіз. [Үлгіге](server/.env.example) сүйеніп, `server/.env` файлын баптаңыз.

```sh
cd server
npm ci
npm run dev
```

[localhost:3000](http://localhost:3000) бетін ашып, `ASTANA24` немесе `CAMPUS25` үйіне қосылыңыз. Express серверін қайта іске қосып, сессия мен деректердің сақталғанын тексеру үшін бетті жаңартыңыз.

<a name="test"></a>

## Тексеру

2027 жылғы 2 қаңтарда `36ea99e` нұсқасы бос PostgreSQL 18.1 базасында Newman 6.2.3 арқылы тексерілді. 22 маршрут бойынша 50 сұрау мен 90 тексеріс 3,369 секундта қатесіз аяқталды. Күтілген `400`, `401`, `404` және `409` жауаптары да тексерілді.

<a name="api"></a>

## REST API

[22 маршрут, сұрау өрістері және жауап кодтары](server/README.md#api) · [Newman командасы мен нәтижелері](server/README.md#postman-and-newman) · [Postman жинағы](server/postman/Uyde.postman_collection.json)

<a name="examples"></a>

## Мысалдар

Үйге кіргеннен кейін сұрауларды жіберіңіз. Бастапқы `ASTANA24` үйінде 6 міндет бар. Екінші бетте бір міндет шығады. ID арқылы сұрағанда орындаушының аты `assigneeName` өрісінде беріледі.

```http
GET /api/chores?page=2&limit=5
GET /api/chores/1
GET /api/weather/astana
```

<a name="layout"></a>

## Жоба құрылымы

| Бума | Міндеті |
| --- | --- |
| `client/` | Бастапқы бет — `index.html` |
| `client/assets/` | Onest қарпі, логотип және `tasks/` ішіндегі суреттер |
| `client/css/` | Бет құрылымы, батырмалар мен қысқы безендіру |
| `client/js/` | Беттер, күй, аудармалар мен fetch сұраулары |
| `server/` | npm командалары, тәуелділік нұсқалары және API нұсқаулығы |
| `server/db/` | Кестелер сызбасы мен бастапқы деректер |
| `server/postman/` | API сұраулары мен тексерістері |
| `server/src/` | `app.js` Express қолданбасын құрып, экспорттайды. `server.js` портты таңдап, серверді іске қосады. |
| `server/src/routes/` | HTTP әдісі мен жолын тиісті функцияға бағыттайды |
| `server/src/controllers/` | Операцияны тексеріп, HTTP жауабын жібереді |
| `server/src/models/` | Үй деректерін сақтайды, кезек пен сатып алуды басқарады |
| `server/src/middleware/` | Сұрауды журналға жазады, сессия мен ID мәнін тексереді, қателерді өңдейді |
| `docs/assets/` | README мұқабалары, тіл батырмалары, сызба мен скриншоттар |

<a name="team"></a>

## Команда

| Аты-жөні | GitHub | Тексерген бөліктері |
| --- | --- | --- |
| Beimzhan Otegen | [@PactusOs](https://github.com/PactusOs) | Дерекқор сызбасы, бастапқы деректер, қосылым пулы, үй сессиялары және Express интеграциясы. |
| Meiirbek Berdibek | [@Mikosh001](https://github.com/Mikosh001) | Міндеттер сұраулары, беттеу, тарих, ауа райы және үш тілдегі клиент. |
| Aslan Sabyr | [@Asikxz008](https://github.com/Asikxz008) | Сатып алу, төлем транзакциялары, чекке қатысушылар, Postman және сервер нұсқаулығы. |

---

[Сервер нұсқаулығы](server/README.md) · [MIT](LICENSE) · [GitHub](https://github.com/Mikosh001/uyde)
