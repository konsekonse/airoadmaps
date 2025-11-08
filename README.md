# AI Roadmaps - Telegram Authentication

Система аутентификации через Telegram Login Widget с проверкой членства в чате.

## 🚀 Возможности

- ✅ Авторизация через официальный Telegram Login Widget
- ✅ Проверка подписи данных от Telegram
- ✅ Проверка членства пользователя в Telegram чате
- ✅ Интеграция с Supabase для хранения данных
- ✅ Защищенные страницы с проверкой доступа

## 📋 Требования

- Node.js 18+ 
- npm или yarn
- Аккаунт Supabase
- Telegram Bot (созданный через @BotFather)
- Telegram чат/группа для проверки членства

## 🛠 Установка

1. **Клонируйте репозиторий и установите зависимости:**

```bash
npm install
```

2. **Создайте Telegram бота:**

   - Откройте Telegram и найдите @BotFather
   - Отправьте команду `/newbot`
   - Следуйте инструкциям для создания бота
   - Сохраните полученный токен
   
3. **Настройте домен для Telegram Login Widget:**

   - Откройте @BotFather в Telegram
   - Отправьте команду `/mybots`
   - Выберите вашего бота
   - Выберите "Bot Settings" → "Domain"
   - Укажите домен вашего сайта:
     - **Для разработки (localhost):** Используйте ngrok или другой туннель:
       ```bash
       # Установите ngrok: https://ngrok.com/
       ngrok http 3000
       # Используйте полученный домен (например: https://abc123.ngrok.io)
       ```
     - **Для production:** Укажите ваш реальный домен (например: `example.com`)
   - ⚠️ **Важно:** Telegram не поддерживает `localhost` напрямую, нужен публичный домен

4. **Добавьте бота в ваш Telegram чат:**

   - Добавьте бота в чат/группу, членство в котором нужно проверять
   - Убедитесь, что бот имеет права администратора (для проверки членства)

5. **Настройте Supabase:**

   - Создайте проект на [supabase.com](https://supabase.com)
   - Выполните миграцию из файла `supabase/migrations/001_create_users_table.sql`
   - Получите URL проекта и ключи API

6. **Настройте переменные окружения:**

   Скопируйте `.env.local.example` в `.env.local` и заполните:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Telegram
# Токен бота (используется на бэкенде для проверки подписи и Bot API)
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
# ID чата для проверки членства (может быть отрицательным для групп)
TELEGRAM_CHAT_ID=your_telegram_chat_id

# Telegram Login Widget
# Username бота БЕЗ @ (например: my_bot, а не @my_bot)
NEXT_PUBLIC_TELEGRAM_BOT_NAME=your_bot_username
```

**Как получить TELEGRAM_CHAT_ID:**
- Добавьте бота @userinfobot в ваш чат
- Отправьте команду `/start`
- Бот вернет ID чата (может быть отрицательным числом для групп)

## 🏃 Запуск

### Разработка

```bash
# Запуск Next.js приложения
npm run dev

# Запуск Telegram бота (в отдельном терминале)
npm run bot
```

Приложение будет доступно по адресу [http://localhost:3000](http://localhost:3000)

### Production

```bash
# Сборка приложения
npm run build

# Запуск
npm start
```

## 📁 Структура проекта

```
airoadmaps/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   └── auth/
│   │       └── telegram/  # Обработка Telegram авторизации
│   ├── layout.tsx         # Главный layout
│   ├── page.tsx           # Главная страница
│   └── globals.css        # Глобальные стили
├── components/            # React компоненты
│   ├── TelegramLogin.tsx  # Telegram Login Widget
│   └── ProtectedContent.tsx # Защищенный контент
├── lib/                   # Утилиты
│   └── supabase-client.ts # Supabase клиент
├── telegram-bot/          # Telegram бот
│   └── index.js           # Основной файл бота
├── supabase/
│   └── migrations/        # SQL миграции
│       └── 001_create_users_table.sql
└── package.json
```

## 🔐 Как это работает

1. **Пользователь заходит на сайт** и видит кнопку "Войти через Telegram"

2. **Telegram Login Widget** отправляет данные пользователя:
   - `id` - Telegram ID пользователя
   - `username` - Username пользователя
   - `photo_url` - URL аватара
   - `auth_date` - Дата авторизации
   - `hash` - Подпись для проверки

3. **Бэкенд проверяет подпись** используя секретный ключ бота

4. **Проверка членства в чате:**
   - Бэкенд вызывает Telegram Bot API `getChatMember`
   - Проверяет статус пользователя (member, administrator, creator)
   - Если пользователь не является участником - доступ запрещается

5. **Сохранение в БД:**
   - Пользователь сохраняется/обновляется в таблице `users`
   - Устанавливается флаг `is_member`

6. **Создание сессии:**
   - Создается JWT токен через Supabase Auth
   - Пользователь получает доступ к защищенным страницам

## 🗄 База данных

Таблица `users` содержит:
- `id` - UUID первичный ключ
- `telegram_id` - Telegram ID пользователя (уникальный)
- `username` - Username пользователя
- `photo_url` - URL аватара
- `is_member` - Флаг членства в чате
- `last_auth_date` - Дата последней авторизации
- `created_at` - Дата создания записи
- `updated_at` - Дата обновления записи

## 🔧 Настройка Supabase

1. Войдите в ваш проект Supabase
2. Перейдите в SQL Editor
3. Выполните SQL из файла `supabase/migrations/001_create_users_table.sql`
4. Убедитесь, что RLS (Row Level Security) включен

## 📝 API Endpoints

### POST `/api/auth/telegram`

Принимает данные от Telegram Login Widget и обрабатывает авторизацию.

**Request Body:**
```json
{
  "id": 123456789,
  "first_name": "John",
  "username": "johndoe",
  "photo_url": "https://...",
  "auth_date": 1234567890,
  "hash": "abc123..."
}
```

**Response (успех):**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "telegram_id": "123456789",
    "username": "johndoe",
    "is_member": true
  }
}
```

**Response (ошибка):**
```json
{
  "error": "Вы должны быть участником чата для доступа"
}
```

## 🐛 Решение проблем

### Бот не может проверить членство

- Убедитесь, что бот добавлен в чат
- Проверьте, что бот имеет права администратора
- Проверьте правильность `TELEGRAM_CHAT_ID`

### Ошибка проверки подписи

- Убедитесь, что `TELEGRAM_BOT_TOKEN` правильный
- Проверьте, что используется тот же бот, что указан в Telegram Login Widget

### Ошибки Supabase

- Проверьте правильность URL и ключей
- Убедитесь, что миграции выполнены
- Проверьте настройки RLS

### Ошибка "Bot domain invalid"

**Важно:** Домен в @BotFather должен **точно совпадать** с доменом, на котором открыт сайт.

1. **Проверьте текущий домен:**
   - Откройте консоль браузера (F12)
   - Выполните: `console.log(window.location.hostname)`
   - Этот домен должен совпадать с доменом в @BotFather

2. **Проверьте настройки в @BotFather:**
   - Откройте @BotFather → `/mybots` → выберите бота
   - "Bot Settings" → "Domain"
   - Домен должен быть БЕЗ `http://`, `https://` и слеша
   - Пример: `abc123.ngrok.io` (не `https://abc123.ngrok.io`)

3. **Если используете ngrok:**
   - Убедитесь, что ngrok запущен
   - Домен меняется при перезапуске ngrok (если не платный аккаунт)
   - Открывайте сайт через ngrok домен, НЕ через localhost
   - После перезапуска ngrok обновите домен в @BotFather

4. **Подождите 1-5 минут** после изменения домена в @BotFather

Подробнее см. файл `TROUBLESHOOTING.md`

## 📄 Лицензия

MIT

## 👨‍💻 Автор

Создано для проекта AI Roadmaps

