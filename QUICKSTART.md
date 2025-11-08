# Быстрый старт

## Шаг 1: Установка зависимостей

```bash
npm install
```

## Шаг 2: Создание Telegram бота

1. Откройте Telegram и найдите @BotFather
2. Отправьте `/newbot` и следуйте инструкциям
3. Сохраните токен бота

## Шаг 2.5: Настройка домена для Login Widget

⚠️ **Важно:** Telegram Login Widget требует публичный домен. Для localhost используйте ngrok.

### Вариант 1: Использование ngrok (для разработки)

1. Установите ngrok: https://ngrok.com/
2. Запустите туннель:
   ```bash
   ngrok http 3000
   ```
3. Скопируйте полученный домен (например: `https://abc123.ngrok.io`)
4. В @BotFather:
   - Отправьте `/mybots`
   - Выберите вашего бота
   - "Bot Settings" → "Domain"
   - Укажите домен БЕЗ `https://` (например: `abc123.ngrok.io`)

### Вариант 2: Production домен

Если у вас есть реальный домен, просто укажите его в настройках бота.

## Шаг 3: Добавление бота в чат

1. Добавьте бота в ваш чат/группу (где нужно проверять членство)
2. Сделайте бота администратором чата

## Шаг 4: Получение Chat ID

1. Добавьте бота @userinfobot в ваш чат
2. Отправьте `/start`
3. Бот вернет ID чата (может быть отрицательным для групп)

## Шаг 5: Настройка Supabase

1. Создайте проект на [supabase.com](https://supabase.com)
2. Перейдите в SQL Editor
3. Выполните SQL из `supabase/migrations/001_create_users_table.sql`
4. Получите:
   - Project URL
   - Anon key (публичный ключ)
   - Service role key (секретный ключ)

## Шаг 6: Настройка переменных окружения

Создайте файл `.env.local` в корне проекта:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Telegram
# Токен бота от @BotFather (используется на бэкенде)
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
# ID чата (может быть отрицательным для групп)
TELEGRAM_CHAT_ID=-1001234567890

# Telegram Login Widget
# Username бота БЕЗ символа @ (например: my_awesome_bot)
NEXT_PUBLIC_TELEGRAM_BOT_NAME=my_awesome_bot

# Опционально
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Шаг 7: Запуск

### Разработка

```bash
# Терминал 1: Next.js приложение
npm run dev

# Терминал 2: Telegram бот (опционально, для тестирования)
npm run bot
```

Откройте [http://localhost:3000](http://localhost:3000)

## Проверка работы

1. Откройте сайт в браузере
2. Нажмите "Войти через Telegram"
3. Авторизуйтесь через Telegram
4. Если вы участник чата - увидите защищенный контент
5. Если нет - получите сообщение об отказе в доступе

## Структура проекта

- `app/` - Next.js App Router (страницы и API routes)
- `components/` - React компоненты
- `lib/` - Утилиты (Supabase клиенты)
- `telegram-bot/` - Telegram бот для проверки членства
- `supabase/migrations/` - SQL миграции для БД
- `middleware.ts` - Middleware для обработки сессий

## Решение проблем

### Бот не может проверить членство
- Убедитесь, что бот добавлен в чат
- Проверьте права администратора бота
- Проверьте правильность `TELEGRAM_CHAT_ID`

### Ошибка проверки подписи
- Убедитесь, что `TELEGRAM_BOT_TOKEN` правильный
- Проверьте, что используется тот же бот в Login Widget

### Ошибки Supabase
- Проверьте правильность URL и ключей
- Убедитесь, что миграции выполнены
- Проверьте настройки RLS (Row Level Security)

