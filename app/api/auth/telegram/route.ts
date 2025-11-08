import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN!
const telegramChatId = process.env.TELEGRAM_CHAT_ID!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Проверка подписи Telegram
function verifyTelegramAuth(data: any): boolean {
  const botToken = telegramBotToken
  const secretKey = crypto
    .createHash('sha256')
    .update(botToken)
    .digest()

  const checkString = Object.keys(data)
    .filter(key => key !== 'hash')
    .sort()
    .map(key => `${key}=${data[key]}`)
    .join('\n')

  const hmac = crypto
    .createHmac('sha256', secretKey)
    .update(checkString)
    .digest('hex')

  return hmac === data.hash
}

// Проверка членства в чате через Telegram Bot API
async function checkChatMembership(userId: number): Promise<boolean> {
  try {
    const response = await fetch(
      `https://api.telegram.org/bot${telegramBotToken}/getChatMember`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: telegramChatId,
          user_id: userId,
        }),
      }
    )

    const data = await response.json()

    if (!data.ok) {
      console.error('Telegram API error:', data)
      return false
    }

    const status = data.result?.status
    return ['member', 'administrator', 'creator'].includes(status)
  } catch (error) {
    console.error('Error checking chat membership:', error)
    return false
  }
}

export async function POST(request: NextRequest) {
  try {
    const userData = await request.json()

    // Проверка подписи
    if (!verifyTelegramAuth(userData)) {
      return NextResponse.json(
        { error: 'Неверная подпись Telegram' },
        { status: 401 }
      )
    }

    const telegramId = userData.id.toString()
    const username = userData.username || null
    const photoUrl = userData.photo_url || null

    // Проверка членства в чате
    const isMember = await checkChatMembership(userData.id)

    // Сохранение/обновление пользователя в БД
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('telegram_id', telegramId)
      .single()

    if (fetchError && fetchError.code !== 'PGRST116') {
      console.error('Error fetching user:', fetchError)
    }

    const userRecord = {
      telegram_id: telegramId,
      username,
      photo_url: photoUrl,
      is_member: isMember,
      last_auth_date: new Date(userData.auth_date * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    }

    let userId: string

    if (existingUser) {
      // Обновляем существующего пользователя
      const { data, error } = await supabase
        .from('users')
        .update(userRecord)
        .eq('telegram_id', telegramId)
        .select()
        .single()

      if (error) {
        console.error('Error updating user:', error)
        return NextResponse.json(
          { error: 'Ошибка обновления пользователя' },
          { status: 500 }
        )
      }

      userId = data.id
    } else {
      // Создаем нового пользователя
      const { data, error } = await supabase
        .from('users')
        .insert(userRecord)
        .select()
        .single()

      if (error) {
        console.error('Error creating user:', error)
        return NextResponse.json(
          { error: 'Ошибка создания пользователя' },
          { status: 500 }
        )
      }

      userId = data.id
    }

    // Если пользователь не является участником чата, отказываем в доступе
    if (!isMember) {
      return NextResponse.json(
        { error: 'Вы должны быть участником чата для доступа' },
        { status: 403 }
      )
    }

    // Создаем или обновляем пользователя в Supabase Auth
    const email = `telegram_${telegramId}@temp.local`
    
    // Ищем пользователя по email
    const { data: usersByEmail, error: listError } = await supabase.auth.admin.listUsers()
    
    let existingAuthUser = null
    if (!listError && usersByEmail?.users) {
      // Ищем пользователя по email или по telegram_id в metadata
      existingAuthUser = usersByEmail.users.find(
        (user) => 
          user.email === email || 
          user.app_metadata?.telegram_id === telegramId ||
          user.user_metadata?.telegram_id === telegramId
      )
    }
    
    let authUserId: string
    
    if (existingAuthUser) {
      // Обновляем существующего пользователя
      const { data: updatedUser, error: updateError } = await supabase.auth.admin.updateUserById(
        existingAuthUser.id,
        {
          user_metadata: {
            ...existingAuthUser.user_metadata,
            telegram_id: telegramId,
            username,
            photo_url: photoUrl,
          },
          app_metadata: {
            ...existingAuthUser.app_metadata,
            provider: 'telegram',
            telegram_id: telegramId,
            is_member: isMember,
          },
        }
      )
      
      if (updateError) {
        console.error('Error updating auth user:', updateError)
        return NextResponse.json(
          { error: 'Ошибка обновления пользователя' },
          { status: 500 }
        )
      }
      
      authUserId = updatedUser.user.id
    } else {
      // Создаем нового пользователя в auth (без указания id, пусть Supabase сгенерирует UUID)
      const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
        email,
        email_confirm: true,
        user_metadata: {
          telegram_id: telegramId,
          username,
          photo_url: photoUrl,
        },
        app_metadata: {
          provider: 'telegram',
          telegram_id: telegramId,
          is_member: isMember,
        },
      })

      if (createError) {
        console.error('Error creating auth user:', createError)
        return NextResponse.json(
          { error: 'Ошибка создания пользователя' },
          { status: 500 }
        )
      }

      authUserId = newUser.user.id
    }

    // Генерируем токен для сессии
    const { data: sessionData, error: sessionError } = await supabase.auth.admin.generateLink({
      type: 'magiclink',
      email,
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
      },
    })

    if (sessionError) {
      console.error('Error generating session:', sessionError)
      // Возвращаем успешный ответ без токена - фронтенд создаст сессию через другой метод
      return NextResponse.json({
        success: true,
        user: {
          id: userId,
          telegram_id: telegramId,
          username,
          is_member: isMember,
        },
        auth_user_id: authUserId,
      })
    }

    // Возвращаем успешный ответ с данными пользователя
    return NextResponse.json({
      success: true,
      user: {
        id: userId,
        telegram_id: telegramId,
        username,
        is_member: isMember,
      },
      auth_user_id: authUserId,
      // Для установки сессии на фронтенде используем auth_user_id
    })
  } catch (error) {
    console.error('Error in telegram auth:', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}

