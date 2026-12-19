# ЖМИ — мобильное приложение, где клиентов ведёт кот-качок

Приложение для фитнеса с логикой **тренер ⇄ клиент**:

- **Клиент** видит только расписание тренировок, прогресс, чат с тренером и шуточные реакции кота-кочка Толика.
- **Тренер** ведёт клиентов, программы, тренировки и прогресс из одного места.

Фронтенд — **Vite + React + TypeScript**.
Приложение для смартфона — **Capacitor** (нативная оболочка для iOS/Android).
Общая логика (мозг Толика) — пакет **`@zhmi/core`**.
Бэкенд — **полностью на сервисах Yandex Cloud**: API Gateway + Cloud Functions + YDB + Object Storage.

---

## Структура

```
.
├─ core/           # @zhmi/core: мозг Толика (needs, mood, FSM, память) + реакции
├─ web/            # Приложение: Vite + React + TS, UI кабинетов + лендинг
│  ├─ src/components   # секции лендинга (Header, Hero, Reactions, …)
│  ├─ src/pages        # страницы (Landing)
│  ├─ src/app          # ПРИЛОЖЕНИЕ: роутинг, auth, кабинеты, мозг, UI-кит
│  │  ├─ client/       #   кабинет клиента (Сегодня, Расписание, Прогресс, Чат)
│  │  ├─ coach/        #   кабинет тренера (Обзор, Клиенты, Расписание)
│  │  ├─ tolik/        #   TolikProvider + TolikView (рендер мозга)
│  │  ├─ auth/         #   вход по телефону, защита маршрутов
│  │  ├─ native/       #   Capacitor: статус-бар, splash, «назад», haptics
│  │  └─ ui/           #   UI-кит (Button, Card, TabBar)
│  ├─ android/         # нативный Android-проект (Capacitor)
│  ├─ capacitor.config.ts
│  └─ public/cats      # реалистичные изображения кота Толика
├─ backend/        # Serverless-бэкенд для Yandex Cloud
├─ tools/imgproc/  # Утилиты обработки изображений (только для разработки)
└─ references/     # Исходные макеты и референсы (не часть сборки)
```

---

## Быстрый старт (фронтенд)

```bash
cd web
npm install
npm run dev        # http://localhost:5173
npm run build      # прод-сборка в web/dist (+ PWA service worker)
npm run preview    # локальный просмотр прод-сборки
```

### Приложение для смартфона (Capacitor)

```bash
cd web
npm run mobile:sync      # build + cap sync (копирует web/dist в нативные проекты)
npm run mobile:android   # открыть Android-проект в Android Studio
npm run mobile:ios       # открыть iOS-проект в Xcode (нужен Mac)
```

Нативные проекты лежат в `web/android` и (после `cap add ios`) `web/ios`.
Для iOS-сборки нужен Mac/Xcode либо облачный CI (например, Codemagic).

### Мозг Толика (пакет core)

```bash
cd core
npm install
npm test           # тесты FSM, нужд и памяти Толика
```

### Подключение к API

Скопируйте `web/.env.example` в `web/.env` и укажите адрес API Gateway:

```
VITE_API_URL=https://d5dxxxxxxx.apigw.yandexcloud.net
```

Без `VITE_API_URL` лендинг работает как есть (статические данные из
`src/lib/reactions.ts`).

---

## Кот Толик

Персонаж-маскот с 8 позами, вырезанными из референсов в реалистичном стиле:

| Поза | Файл | Событие |
|------|------|---------|
| Приветствие | `cat-greet.png` | `greeting` |
| Победный танец | `cat-victory.png` | `session_completed` |
| Пропуск тренировки | `cat-skip.png` | `session_skipped` |
| «А позвонить?» | `cat-phone.png` | `coach_silent_3d` |
| Новый рекорд | `cat-record.png` | `personal_record` |
| Сон на скамье | `cat-sleep.png` | `empty_day` |
| Прогресс | `cat-progress.png` | `monthly_progress` |
| Мотивация | `cat-motivation.png` | тон «дружелюбный» |

### Мозг Толика (`core/`)

Толик — не картинка, а персонаж с состоянием. Мозг живёт в `core/` и общий для
web и backend:

- **Нужды** (`needs.ts`) — шкалы `energy, hype, boredom, care, pride`, меняются
  со временем и от событий.
- **Настроение** (`mood.ts`) — вычисляется из нужд (`sleepy/chill/playful/proud/grumpy/drill`).
- **FSM** (`brain.ts`) — `idle → reacting/celebrating/sulking/sleeping`.
- **Память** (`memory.ts`) — стрик, пропуски, рекорды, «что уже сказал сегодня».
- **Реакции** (`reactions.ts`) — словарь поз и реплик по тону `friendly/sassy/sergeant`.

Мозг чистый и детерминированный (тесты в `core/test`). В UI его поднимает
`TolikProvider`, показывает `TolikView` (сейчас — PNG-позы; позже Live2D/3D
через сменный `RendererAdapter`).

---

## Бэкенд: Yandex Cloud (serverless)

| Сервис | Роль |
|--------|------|
| **API Gateway** | Единая точка входа, маршрутизация по OpenAPI |
| **Cloud Functions** | 5 функций: auth, sessions, messages, clients, reactions |
| **YDB** (serverless) | Таблицы users, clients, sessions, messages |
| **Object Storage** | Изображения кота, аватары, вложения чата |
| **JWT** | Авторизация по телефону (в бете код возвращается в ответе) |

### Эндпоинты

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/auth` | Вход по телефону → JWT |
| GET | `/sessions` | Расписание (клиент — свои, тренер — по клиентам) |
| POST | `/sessions` | Создать тренировку (тренер) |
| PATCH | `/sessions` | Статус `completed`/`skipped` → реакция Толика |
| GET | `/messages?peerId=` | История чата |
| POST | `/messages` | Отправить сообщение |
| GET | `/clients` | Клиенты тренера |
| POST | `/clients` | Добавить клиента |
| GET | `/reactions` | Словарь реакций |
| POST | `/reactions` | Реакция на событие с учётом тона |

### Сборка и деплой

```bash
cd backend
npm install
npm run typecheck      # проверка типов
npm run package        # esbuild → dist/<fn>.js (самодостаточные бандлы)

# Деплой (нужен yc CLI + `yc init` и ydb CLI):
YC_FOLDER_ID=b1g... \
YC_SA_ID=aje... \
YDB_ENDPOINT=grpcs://ydb.serverless.yandexcloud.net:2135 \
YDB_DATABASE=/ru-central1/b1g.../etn... \
JWT_SECRET=... \
npm run deploy
```

Скрипт `deploy.mjs` применяет `schema.yql`, создаёт/обновляет функции, подставляет
их `function_id` в спецификацию и публикует API Gateway.

> Полная пошаговая инструкция — в `backend/README.md`.

---

## Технологии

- **Фронтенд:** Vite, React 19, TypeScript, vite-plugin-pwa
- **Бэкенд:** Node.js 20, TypeScript, esbuild, ydb-sdk, jsonwebtoken
- **Инфраструктура:** Yandex Cloud (API Gateway, Cloud Functions, YDB, Object Storage)

## Лицензия

Учебный/демонстрационный проект.
