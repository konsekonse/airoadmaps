import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(request: NextRequest) {
  try {
    const { auth_user_id } = await request.json()

    if (!auth_user_id) {
      return NextResponse.json(
        { error: 'auth_user_id is required' },
        { status: 400 }
      )
    }

    // Получаем пользователя из auth
    const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(
      auth_user_id
    )

    if (userError || !userData?.user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Создаем magic link для установки сессии
    // Всегда используем клиентский подход через callback page
    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'magiclink',
      email: userData.user.email!,
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
      },
    })

    if (linkError) {
      console.error('Error generating link:', linkError)
      return NextResponse.json(
        { error: 'Failed to generate session link' },
        { status: 500 }
      )
    }

    // Возвращаем ссылку для клиента - он перенаправится на callback page
    // Callback page обработает токены из hash и установит сессию
    return NextResponse.json({ 
      success: true,
      auth_user_id: auth_user_id,
      login_url: linkData.properties.action_link,
    })
  } catch (error) {
    console.error('Error in session route:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

