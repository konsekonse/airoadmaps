'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase-client'

interface ProtectedContentProps {
  session: any
}

export default function ProtectedContent({ session }: ProtectedContentProps) {
  const [userData, setUserData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUserData = async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('telegram_id', session.user.id)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('Ошибка загрузки данных:', error)
      } else {
        setUserData(data)
      }
      setLoading(false)
    }

    if (session) {
      fetchUserData()
    }
  }, [session])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.reload()
  }

  if (loading) {
    return (
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '2rem',
        boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
        textAlign: 'center',
      }}>
        Загрузка...
      </div>
    )
  }

  return (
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
        Добро пожаловать!
      </h1>
      
      {userData && (
        <div style={{
          marginBottom: '2rem',
          padding: '1rem',
          background: '#f5f5f5',
          borderRadius: '8px',
        }}>
          <p style={{ marginBottom: '0.5rem', color: '#666' }}>
            <strong>Username:</strong> @{userData.username || 'не указан'}
          </p>
          <p style={{ marginBottom: '0.5rem', color: '#666' }}>
            <strong>Telegram ID:</strong> {userData.telegram_id}
          </p>
          <p style={{ marginBottom: '0.5rem', color: '#666' }}>
            <strong>Участник чата:</strong> {userData.is_member ? '✅ Да' : '❌ Нет'}
          </p>
          {userData.photo_url && (
            <img 
              src={userData.photo_url} 
              alt="Avatar" 
              style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                marginTop: '1rem',
              }}
            />
          )}
        </div>
      )}

      <button
        onClick={handleLogout}
        style={{
          width: '100%',
          padding: '0.75rem',
          background: '#ef4444',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '1rem',
          cursor: 'pointer',
          fontWeight: '600',
        }}
      >
        Выйти
      </button>
    </div>
  )
}

