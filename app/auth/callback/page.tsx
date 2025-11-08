'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase-client'
import { useRouter } from 'next/navigation'

export default function AuthCallback() {
  const router = useRouter()

  useEffect(() => {
    const handleCallback = async () => {
      const supabase = createClient()

      // Извлекаем токены из hash в URL
      const hash = window.location.hash.substring(1)
      if (hash) {
        const hashParams = new URLSearchParams(hash)
        const accessToken = hashParams.get('access_token')
        const refreshToken = hashParams.get('refresh_token')

        if (accessToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken || '',
          })

          if (error) {
            console.error('Error setting session:', error)
            router.push('/?error=session_failed')
            return
          }

          // Сессия установлена, перенаправляем на главную
          router.push('/')
          return
        }
      }

      // Если нет токенов в hash, проверяем query params
      const urlParams = new URLSearchParams(window.location.search)
      const token = urlParams.get('token')
      const type = urlParams.get('type')

      if (token && type === 'magiclink') {
        // Пробуем обработать токен
        const { error } = await supabase.auth.verifyOtp({
          token_hash: token,
          type: 'magiclink',
        })

        if (error) {
          console.error('Error verifying token:', error)
          router.push('/?error=auth_failed')
          return
        }

        router.push('/')
        return
      }

      // Если ничего не найдено, перенаправляем на главную
      router.push('/')
    }

    handleCallback()
  }, [router])

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      color: 'white',
    }}>
      Обработка авторизации...
    </div>
  )
}

