# Силовий Атлет - каталог силових вправ

Навчальний проєкт з дисципліни «Клієнтські технології вебпрограмування» (СумДУ, група ІН-42).
Варіант 8 «Тренування та вправи». Лабораторна робота № 18 «Візуальні ефекти та стани інтерфейсу».

## Збирання

Вихідний код - у каталозі `src/` (лише `.ts`), сторінки підключають скомпільований `js/`.
Файли в `js/` не редагуються вручну: їх створює компілятор TypeScript.

```
npm install          # TypeScript 7 як залежність розробки
npm run build        # src/ -> js/ (з картами коду .js.map)
npm run watch        # збирання після кожного збереження
npm run typecheck    # лише перевірка типів
npm run checks       # збирання і 12 перевірок модуля motion.ts у Node.js
```

Каталог `js/` зберігається в репозиторії, бо GitHub Pages публікує сайт без кроку збирання.
Перед кожним комітом виконується `npm run build`, щоб `js/` відповідав `src/`.

Переведення на TypeScript завершено: у ЛР11 - `types/`, `data`, `format`, `collection`, `debounce`, `validators`;
у ЛР12 - модулі роботи з DOM і подіями (`guards`, `form-values`, `dom`, `card`, `catalog`, `stats`, `highlight`,
`actions`, `filters`, `details`, `form-fields`, `messages`, `form-validation`, `form-data`,
`description-requirement`) і точки входу (`main`, `details-page`, `admin-page`, `admin-edit-page`, `feedback`).
`tsconfig.json` без `allowJs`/`checkJs`, з `noEmitOnError`: за помилки типу файли в `js/` не створюються.

## Асинхронний сервіс даних (ЛР13)

Сторінки каталогу й деталей отримують дані не з модуля, а з сервісу з інтерфейсом `ExerciseService`
(`src/exercise-service.ts`). Поки сервера немає, інтерфейс реалізує імітація `src/mock-service.ts`:
відповідь надходить через 300-1200 мс як рядок JSON і розбирається функціями-перевірками з `src/parse.ts`.
Сервіс створюється в одному місці - `src/create-service.ts`.

Режим налагодження - параметри адреси будь-якої сторінки:

| Параметр | Значення | Приклад |
|---|---|---|
| `delay` | фіксована затримка відповіді, мс | `index.html?delay=8000` - тайм-аут каталогу (5 с) |
| `failureRate` | імовірність збою від 0 до 1 | `details.html?id=e1&failureRate=0.5` |
| `minDelay`, `maxDelay` | діапазон затримки, мс | `index.html?minDelay=100&maxDelay=3000` |

Некоректні значення ігноруються, діють значення за замовчуванням.

## Читання даних з REST API (ЛР14)

Дані каталогу лежать у файлі `api/db.json` (колекції `exercises` і `comments`; з ЛР15 файл створюється
з `api/db.seed.json`) і роздаються json-server 1.0.0-beta.15. Під час розробки працюють три процеси, кожен у власному терміналі:

```
npm run api          # json-server: http://localhost:3000/exercises, http://localhost:3000/comments
npm run watch        # компілятор TypeScript
                     # + статичний сервер сторінок (Live Server або python -m http.server)
```

Джерело даних обирає `readDataSource` (`src/config.ts`): на `localhost` і `127.0.0.1` - API,
на будь-якому іншому хості (GitHub Pages) - імітація. Параметр `?source=api` або `?source=mock` має пріоритет.

| Модуль | Призначення |
|---|---|
| `src/config.ts` | `API_BASE_URL`, `REQUEST_TIMEOUT_MS`, вибір джерела даних |
| `src/http-service.ts` | клієнт API на `fetch`: побудова адрес, перевірка `response.ok`, розбір JSON |
| `src/retry.ts` | до трьох спроб для тимчасових збоїв з експоненційною паузою |
| `src/load-state.ts` | тип `LoadState` і зрозумілі повідомлення про помилки |
| `src/catalog-view.ts`, `src/details-view.ts` | відображення станів каталогу й сторінки деталей |

Запити читання (запит сторінки каталогу й операції зміни - у розділі ЛР15):

| Запит | Призначення |
|---|---|
| `GET /exercises` | усі вправи: таблиця адміністрування, перевірка унікальності назви й коду |
| `GET /exercises/e3` | одна вправа (404 - вправи немає) |
| `GET /comments?exerciseId=e3` | коментарі до вправи |
| `GET /exercises?category=back&difficulty:ne=advanced&id:ne=e3` | та сама група м'язів, інший рівень |

## Повний CRUD і серверний каталог (ЛР15)

Початкові дані - `api/db.seed.json` (15 вправ, 7 коментарів). Робочий `api/db.json` змінює json-server,
тому він у `.gitignore`; перший `npm run api` створює його з початкових даних.

```
npm run api          # json-server на http://localhost:3000
npm run api:reset    # повернути початкові дані (сервер можна не зупиняти)
```

Сценарій скидання записує вміст файлу, а не копіює файл: `copyFileSync` у Windows на мить блокує
`db.json`, json-server отримує `EBUSY` і лишає в пам'яті старі дані.

| Запит | Операція |
|---|---|
| `GET /exercises?_sort=title&_page=2&_per_page=6&_where={...}` | сторінка каталогу: пошук, фільтри, сортування |
| `POST /exercises` | створення: тіло без `id`, відповідь 201 з `id` від сервера |
| `PATCH /exercises/e3` | зміна: у тілі лише змінені поля |
| `DELETE /exercises/e3?_dependent=comments` | видалення вправи разом з коментарями до неї |

Умови відбору - в одному параметрі `_where`: якщо він є, json-server ігнорує звичайні параметри.
Група м'язів і рівень складності - два ключі цього об'єкта:
`{"category":{"eq":"chest"},"difficulty":{"eq":"advanced"}}`.

`difficultyRank` (0, 1, 2) є лише в базі: за рядком `difficulty` сервер сортував би за абеткою
(advanced, beginner, intermediate). Клієнт API дописує ранг щоразу, коли надсилає рівень.

| Модуль | Призначення |
|---|---|
| `src/types/catalog-query.ts` | `CatalogQuery`, `DEFAULT_QUERY`, `PER_PAGE`, `Page` |
| `src/catalog-query.ts` | стан каталогу в адресі й у параметрах json-server |
| `src/filter-form.ts`, `src/pagination-view.ts` | форма фільтрів, перемикач сторінок |
| `src/paginate.ts` | поділ масиву на сторінки в імітації |
| `src/item-diff.ts`, `src/item-draft.ts` | різниця для PATCH, повний об'єкт з даних форми |
| `src/form-state.ts`, `src/confirm-dialog.ts` | стан очікування й повідомлення форми, діалог підтвердження |
| `src/admin-table.ts` | таблиця вправ на сторінці адміністрування |
| `src/notice.ts` | повідомлення після переходу (`?notice=created`, `?notice=deleted`) |

Запити зміни автоматично не повторюються. На GitHub Pages зміни живуть у пам'яті сторінки
й зникають після переходу чи перезавантаження.

## Адаптивність (ЛР16)

Базові стилі описують вузький екран, медіазапити - лише `(width >= 40rem)` і `(width >= 64rem)` поряд із правилами
свого компонента. Обґрунтування точок перелому - на початку `css/main.css`, заміри й перевірка - у
[`docs/responsive.md`](docs/responsive.md), експерименти - у [`docs/experiments.md`](docs/experiments.md).

| Частина | Вузький екран | Від `40rem` | Від `64rem` |
|---|---|---|---|
| Навігація | кнопка «Меню», `popover` без JavaScript | рядок у шапці | рядок у шапці |
| Каталог | фільтри над картками, чипи з прокруткою | чипи переносяться | панель фільтрів 16rem ліворуч |
| Деталі | один стовпець, програма - блок на кожен рівень | програма таблицею | схожі вправи в колонці 14rem |

Картка змінюється не від вікна, а від свого місця: `<li class="catalog__item">` - контейнер `card / inline-size`,
у контейнері вужчому за `15rem` картка компактна. Функція `createCard` одна для каталогу й схожих вправ.

Зображення - файли WebP у `images/`:

| Файли | Пропорції | Де |
|---|---|---|
| `<id>-320`, `-480`, `-640`, `-960` | 4:3 | картки |
| `<id>-wide-480`, `-960`, `-1440` | 3:2 | сторінка деталей від `40rem` |
| `<id>-square-320`, `-640`, `-720`, `-960` | 1:1 | сторінка деталей на вузькому екрані |

`src/images.ts` будує адреси й містить `CARD_SIZES`. Якщо змінюється сітка карток, це значення треба перерахувати.

## Аудит, метадані й продуктивність (ЛР17)

Журнал зауважень з оцінками «до / після» - [`docs/audit/issues.md`](docs/audit/issues.md), звіти Lighthouse 13.9.1 -
у `docs/audit/before/` і `docs/audit/after/`.

| Файл | Призначення |
|---|---|
| `src/page-meta.ts` | `updatePageMeta`: назва, опис і канонічна адреса сторінки деталей; `noindex` для неіснуючої вправи |
| `src/structured-data.ts` | `buildExerciseJsonLd` (тип `ExercisePlan`) і `renderJsonLd` (елемент `script` через `JSON.stringify`) |
| `index.html` | статичний JSON-LD `ItemList`: шість розділів і вправи першої сторінки |
| `robots.txt`, `sitemap.xml` | карта сайту: каталог, «Про проєкт» і 15 сторінок деталей |
| `images/og-cover.jpg`, `favicon.svg` | зображення попереднього перегляду 1200x630 і піктограма |

Що треба оновлювати вручну:

- після зміни імпортів - перелік `modulepreload` у `details.html` (з ЛР18 там є і `motion.js`, `shared-image.js`);
- після зміни початкових даних - JSON-LD і попереднє завантаження першої картки в `index.html`, адреси в `sitemap.xml`;
- після перенесення сайту - `SITE_URL` у `src/config.ts` та абсолютні адреси в `<head>` сторінок, `robots.txt` і `sitemap.xml`.

## Рух і стани (ЛР18)

Тривалості, криві й крок затримки - токени в шарі `base` файлу `css/main.css`. Чисел тривалості поза токенами немає ніде, крім
блиску скелетних карток (`1.2s linear infinite`). Для `prefers-reduced-motion: reduce` усі токени обнуляє один медіазапит.

| Токен | Значення | Де використано | Зменшений рух |
|---|---|---|---|
| `--duration-fast` | 150 мс | наведення, натискання, зникнення | 0 |
| `--duration-normal` | 250 мс | поява карток, діалогу, повідомлень, рух індикатора рівня | 0 |
| `--duration-slow` | 400 мс | переміщення карток і зображення між сторінками | 0 |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | поява і стани | - |
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | переміщення видимого елемента | - |
| `--stagger-step` | 40 мс | затримка між картками, не більше восьми кроків | 0 |
| `--press-scale`, `--lift` | 0.97; -0.125rem | натискання кнопки, підняття картки | 1; 0 |

| Файл | Призначення |
|---|---|
| `src/motion.ts` | `prefersReducedMotion`, `canUseViewTransitions`, `updateWithTransition`, `setTransitionName` |
| `src/shared-image.ts` | зображення з картки на сторінці деталей, поки вправа завантажується |
| `src/checks.ts` | перевірки `motion.ts` без браузера |
| `src/description-requirement.ts` | поле опису техніки: з'являється для рівня «Високий» або за кнопкою |

Стани оформлено за атрибутами: `aria-pressed`, `aria-expanded`, `aria-current`, `aria-busy`, `aria-invalid`, `disabled`.
Окремих класів для них немає, тому вигляд не може розійтися з тим, що чує користувач програми екранного доступу.

Що треба знати, змінюючи код:

- `match-element` дає ім'я елементу, а не вправі. `renderCatalog` лишає `<li>` вправи, яка вже була в списку, інакше
  картка не переїде, а з'явиться заново;
- корінь сторінки не має імені переходу під час оновлення каталогу, тож фільтри реагують і до кінця анімації;
- `details-page.js` блокує перший кадр (`blocking="render"`) лише після переходу зі сторінки сайту: без цього
  зображення з картки не встигає з'явитися до початку анімації;
- поле опису сховане в розмітці форм атрибутом `hidden`; без JavaScript його показує `@media (scripting: none)`.

Експерименти - у [`docs/experiments-lr18.md`](docs/experiments-lr18.md).

## Сторінки

| Файл | Призначення |
|---|---|
| `index.html` | Каталог вправ |
| `details.html` | Сторінка деталей вправи + форма відгуку та запису на тренування |
| `about.html` | Про проєкт |
| `admin.html` | Таблиця вправ і форма додавання |
| `admin-edit.html` | Форма редагування й видалення вправи |

## Словник полів моделі вправи

Повний словник разом із полями, доданими в ЛР8, - у файлі [`docs/model.md`](docs/model.md).

## Стан каталогу (ЛР9, ЛР15)

Стан зберігається в одному об'єкті (тип `CatalogQuery` і `DEFAULT_QUERY` у `src/types/catalog-query.ts`) і повторюється в адресі: `index.html?q=жим&category=chest&page=2`. Значення за замовчуванням в адресу не записуються, некоректні замінюються ними. Набір тексту змінює адресу через `replaceState`, решта дій - через `pushState`.

| Параметр адреси | Поле форми | Початкове значення (`DEFAULT_QUERY`) | Допустимі значення |
|---|---|---|---|
| `q` (ключ `query`) | `input type="search"` | `''` | рядок до 100 символів |
| `category` | перемикачі-чипи `type="radio"` | `'all'` | `all`, `legs`, `chest`, `back`, `shoulders`, `core`, `arms` |
| `difficulty` | перемикачі-чипи `type="radio"` | `'all'` | `all`, `beginner`, `intermediate`, `advanced` |
| `sort` | `select` | `'title-asc'` | `title-asc`, `reps-asc`, `reps-desc`, `difficulty-asc`, `date-desc` |
| `baseOnly` | `input type="checkbox"` | `false` | `true` / `false` |
| `page` | - (перемикач сторінок) | `1` | ціле число від 1; номер за межами сервер замінює на останню сторінку |

## Поля форми відгуку та запису на тренування

Вбудовані обмеження й власні правила валідації (ЛР10) для цієї форми і форм адміністратора описано в [`docs/model.md`](docs/model.md#валідація-лр10).

| `name` | Поле | Тип даних | Елемент керування | Обмеження |
|---|---|---|---|---|
| `exerciseId` | Вправа | string | `input type="hidden"` | - |
| `name` | Ім'я | string | `input type="text"` | `required`, `minlength="2"`, `maxlength="60"`, `autocomplete="name"` |
| `email` | Електронна пошта | string | `input type="email"` | `required`, `autocomplete="email"` |
| `phone` | Телефон | string | `input type="tel"` | необов'язкове, `pattern="\+380[0-9]{9}"`, `autocomplete="tel"` |
| `trainingDate` | Дата тренування | date | `input type="date"` | `required`, `min`/`max` |
| `trainingTime` | Час початку | time | `input type="time"` | `required`, `step="1800"` (кожні 30 хв), робочі години 08:00-21:00 |
| `rating` | Оцінка вправи | integer 1-5 | `input type="radio"` | `required` (група) |
| `rpe` | Відчуте навантаження (RPE) | integer 1-10 | `input type="range"` | `min="1"`, `max="10"`, `step="1"` |
| `comment` | Коментар | string | `textarea` | `minlength="10"`, `maxlength="500"` |
| `consent` | Згода з правилами | boolean | `input type="checkbox"` | `required` |
