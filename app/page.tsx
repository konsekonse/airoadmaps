'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase-client'
import TelegramLogin from '@/components/TelegramLogin'
import ProtectedContent from '@/components/ProtectedContent'

export default function Home() {
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    
    // Проверяем текущую сессию
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // Слушаем изменения аутентификации
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        minHeight: '100vh',
        color: 'white'
      }}>
        Загрузка...
      </div>
    )
  }

  return (
    <main style={{
      width: '100%',
      maxWidth: '600px',
      padding: '2rem',
    }}>
      {!session ? (
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '2rem',
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
        }}>
          <h1 style={{
            fontSize: '2rem',
            marginBottom: '1rem',
            color: '#333',
            textAlign: 'center',
          }}>
            Добро пожаловать
          </h1>
          <p style={{
            color: '#666',
            marginBottom: '2rem',
            textAlign: 'center',
          }}>
            Войдите через Telegram для доступа к контенту
          </p>
          <TelegramLogin />
        </div>
      ) : (
        <ProtectedContent session={session} />
      )}
    </main>
  )
}

