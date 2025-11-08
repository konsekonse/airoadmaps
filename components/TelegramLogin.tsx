'use client'

import { useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase-client'

declare global {
  interface Window {
    Telegram?: {
      Login: {
        auth: (options: any, callback: (data: any) => void) => void
      }
    }
  }
}

export default function TelegramLogin() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Проверяем наличие необходимых переменных
    const botName = process.env.NEXT_PUBLIC_TELEGRAM_BOT_NAME
    if (!botName) {
      console.error('NEXT_PUBLIC_TELEGRAM_BOT_NAME не установлен')
      return
    }

    // Логируем информацию для отладки
    console.log('Telegram Login Widget настройки:', {
      botName,
      currentDomain: window.location.hostname,
      currentUrl: window.location.href,
    })

    // Загружаем Telegram Login Widget скрипт
    const script = document.createElement('script')
    script.src = 'https://telegram.org/js/telegram-widget.js?22'
    script.async = true
    script.setAttribute('data-telegram-login', botName)
    script.setAttribute('data-size', 'large')
    script.setAttribute('data-onauth', 'onTelegramAuth(user)')
    script.setAttribute('data-request-access', 'write')
    
    // Обработка ошибок загрузки скрипта
    script.onerror = () => {
      console.error('Ошибка загрузки Telegram Widget скрипта')
    }
    
    if (containerRef.current) {
      containerRef.current.appendChild(script)
    }

    // Глобальная функция для обработки авторизации
    ;(window as any).onTelegramAuth = async (user: any) => {
      try {
        // Отправляем данные на бэкенд для проверки
        const response = await fetch('/api/auth/telegram', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(user),
        })

        const data = await response.json()

        if (data.error) {
          alert(`Ошибка: ${data.error}`)
          return
        }

        if (data.success && data.auth_user_id) {
          // Устанавливаем сессию через кастомный endpoint
          const sessionResponse = await fetch('/api/auth/session', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              auth_user_id: data.auth_user_id,
            }),
          })

          const sessionData = await sessionResponse.json()

          if (sessionData.error) {
            console.error('Session error:', sessionData.error)
            alert(`Ошибка создания сессии: ${sessionData.error}`)
            return
          }

          // Если есть login_url, перенаправляем на него для установки сессии
          if (sessionData.login_url) {
            window.location.href = sessionData.login_url
            return
          }

          // Если сессия установлена через cookies, просто перезагружаем страницу
          window.location.reload()
        } else if (data.success) {
          // Если нет auth_user_id, просто перезагружаем
          window.location.reload()
        } else {
          alert('Доступ запрещен. Вы должны быть участником чата.')
        }
      } catch (error) {
        console.error('Ошибка авторизации:', error)
        alert('Произошла ошибка при авторизации')
      }
    }

    return () => {
      // Очистка при размонтировании
      if (containerRef.current && script.parentNode) {
        script.parentNode.removeChild(script)
      }
      delete (window as any).onTelegramAuth
    }
  }, [])

  return (
    <div 
      ref={containerRef}
      style={{
        display: 'flex',
        justifyContent: 'center',
        marginTop: '1rem',
      }}
    />
  )
}

