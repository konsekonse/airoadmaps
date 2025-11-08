// Загружаем переменные окружения из .env файла
// Пробуем сначала .env.local, затем .env
const dotenv = require('dotenv');
const fs = require('fs');

if (fs.existsSync('.env.local')) {
  dotenv.config({ path: '.env.local' });
} else if (fs.existsSync('.env')) {
  dotenv.config({ path: '.env' });
} else {
  console.warn('⚠️  Предупреждение: файлы .env.local или .env не найдены');
}

const TelegramBot = require('node-telegram-bot-api');

// Получаем токен бота из переменных окружения
const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
  console.error('Ошибка: TELEGRAM_BOT_TOKEN не установлен в переменных окружения');
  process.exit(1);
}

// Создаем экземпляр бота
const bot = new TelegramBot(token, { polling: true });

// Обработчик команды /start
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const firstName = msg.from.first_name;
  
  bot.sendMessage(
    chatId,
    `Привет, ${firstName}! 👋\n\n` +
    `Я бот для проверки членства в чате.\n` +
    `Используй меня для авторизации на сайте через Telegram Login Widget.\n\n` +
    `Команды:\n` +
    `/help - показать эту справку\n` +
    `/status - проверить статус бота`
  );
});

// Обработчик команды /help
bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  
  bot.sendMessage(
    chatId,
    `📖 Справка по боту:\n\n` +
    `Этот бот используется для проверки членства пользователей в чате.\n\n` +
    `Для работы с сайтом:\n` +
    `1. Убедитесь, что бот добавлен в нужный чат\n` +
    `2. Используйте Telegram Login Widget на сайте\n` +
    `3. Бот автоматически проверит ваше членство в чате\n\n` +
    `Бот должен иметь права администратора в чате для проверки членства.`
  );
});

// Обработчик команды /status
bot.onText(/\/status/, async (msg) => {
  const chatId = msg.chat.id;
  
  try {
    const botInfo = await bot.getMe();
    bot.sendMessage(
      chatId,
      `✅ Бот работает\n\n` +
      `Имя: ${botInfo.first_name}\n` +
      `Username: @${botInfo.username}\n` +
      `ID: ${botInfo.id}`
    );
  } catch (error) {
    bot.sendMessage(chatId, `❌ Ошибка получения статуса: ${error.message}`);
  }
});

// Обработка ошибок
bot.on('polling_error', (error) => {
  console.error('Ошибка polling:', error);
});

// Обработка всех сообщений (для логирования)
bot.on('message', (msg) => {
  if (!msg.text?.startsWith('/')) {
    console.log(`Получено сообщение от ${msg.from.username || msg.from.first_name}: ${msg.text}`);
  }
});

console.log('🤖 Telegram бот запущен и готов к работе!');
console.log('Используйте команду /start в Telegram для начала работы.');

