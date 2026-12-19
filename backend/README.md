# Бэкенд «ЖМИ» на Yandex Cloud

Serverless-бэкенд: **API Gateway → Cloud Functions → YDB**, изображения — в
**Object Storage**. Всё внутри Yandex Cloud, данные хранятся в РФ.

## Архитектура

```
Клиент (PWA)
   │  HTTPS + JWT
   ▼
API Gateway  (api-gateway.yaml, OpenAPI 3)
   │  проксирует пути в функции
   ├─ /auth       → fn auth        вход по телефону
   ├─ /sessions   → fn sessions    расписание + реакции Толика
   ├─ /messages   → fn messages    чат тренер ⇄ клиент
   ├─ /clients    → fn clients     база клиентов тренера
   └─ /reactions  → fn reactions   словарь/движок реакций
   ▼
YDB (serverless): users, clients, sessions, messages
Object Storage: изображения кота Толика, вложения
```

## Шаги развёртывания

### 1. Подготовка окружения

```bash
# Yandex Cloud CLI
curl -sSL https://storage.yandexcloud.net/yandexcloud-yc/install.sh | bash
yc init                     # выберите каталог, получите folder-id

# YDB CLI (для применения схемы)
# https://ydb.tech/docs/ru/quickstart#install-ydb-cli

# Зависимости бэкенда
cd backend && npm install
```

### 2. Создайте ресурсы

```bash
# Сервисный аккаунт для функций (доступ к YDB и Object Storage)
yc iam service-account create --name zhmi-sa
SA_ID=$(yc iam service-account get zhmi-sa --format json | jq -r .id)

# Роли
yc resource-manager folder add-access-binding <FOLDER_ID> \
  --role editor --service-account-id $SA_ID

# Serverless БД YDB
yc ydb database create zhmi-db --serverless --location ru-central1

# Получите эндпоинт и путь БД
yc ydb database get zhmi-db --format json
```

### 3. Секреты

`JWT_SECRET` — любая длинная случайная строка. Функции получают переменные
`YDB_ENDPOINT`, `YDB_DATABASE`, `JWT_SECRET` при деплое (см. `scripts/deploy.mjs`).

### 4. Деплой

```bash
cd backend
npm run typecheck && npm run package

YC_FOLDER_ID=<...> \
YC_SA_ID=<...> \
YDB_ENDPOINT=grpcs://ydb.serverless.yandexcloud.net:2135 \
YDB_DATABASE=/ru-central1/<...>/<...> \
JWT_SECRET=<...> \
npm run deploy
```

Скрипт `scripts/deploy.mjs`:

1. Собирает самодостаточные бандлы (`esbuild`, `dist/<fn>.js`).
2. Применяет `schema.yql` к YDB.
3. Создаёт/обновляет 5 Cloud Functions (runtime `nodejs20`).
4. Подставляет `function_id` в `api-gateway.yaml` и публикует API Gateway.

### 5. Свяжите фронтенд с API

```bash
cd web
echo "VITE_API_URL=https://<api-id>.apigw.yandexcloud.net" > .env
npm run build
```

## Локальная проверка функции

Бандлы — обычный CommonJS, поэтому функцию можно вызвать напрямую:

```bash
node -e "require('./dist/reactions.js').handler({httpMethod:'POST',body:JSON.stringify({event:'personal_record',mood:'sergeant'})}).then(r=>console.log(r.body))"
```

## Схема данных (YDB)

См. `schema.yql`:

- `users(id, phone, role, name, created_at)` — тренеры и клиенты
- `clients(coach_id, client_id, mood, created_at)` — связь тренер ⇄ клиент
- `sessions(id, client_id, coach_id, title, scheduled_at, status, duration_min)`
- `messages(id, coach_id, client_id, sender_id, text, created_at)`

## Object Storage (изображения)

Изображения кота Толика лежат в `web/public/cats` и раздаются статикой.
Для загрузки пользовательских файлов создайте бакет и выдайте SA право
`storage.uploader`; фронтенд сможет получать presigned-URL через отдельную функцию
(при необходимости добавьте `functions/uploads`).

## Безопасность

- Авторизация — JWT (HS256) в заголовке `Authorization: Bearer <token>`.
- Тренер и клиент видят только свои данные (проверки в каждой функции).
- В бете код входа возвращается в ответе `/auth`; в проде подключите SMS-провайдера.
