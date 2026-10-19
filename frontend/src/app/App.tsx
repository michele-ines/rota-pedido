import { PackageCheck, LogOut, UserRound } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import type { User } from '../features/auth/domain/auth'
import { AuthForm } from '../features/auth/presentation/AuthForm'
import { OrdersScreen } from '../features/orders/presentation/OrdersScreen'
import { ApiError } from '../shared/application/ApiError'
import { Button } from '../shared/ui/Button'
import { auth, orders } from './services'
import styles from '../shared/styles/Screen.module.css'

type Session =
  | { state: 'loading' }
  | { state: 'anonymous'; message?: string }
  | { state: 'authenticated'; user: User }
  | { state: 'error'; message: string }

async function readSession(): Promise<Session> {
  try {
    return { state: 'authenticated', user: await auth.me() }
  } catch (error) {
    return error instanceof ApiError && error.status === 401
      ? { state: 'anonymous' }
      : {
          state: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Não foi possível verificar a sessão.',
        }
  }
}

export default function App() {
  const [session, setSession] = useState<Session>({ state: 'loading' })
  const [logoutBusy, setLogoutBusy] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const expired = useCallback(
    () =>
      setSession({
        state: 'anonymous',
        message: 'Sua sessão expirou. Entre novamente.',
      }),
    [],
  )
  const restore = () => readSession().then(setSession)
  useEffect(() => {
    let active = true
    void readSession().then((result) => {
      if (active) setSession(result)
    })
    return () => {
      active = false
    }
  }, [])
  async function logout() {
    setLogoutBusy(true)
    setLogoutError('')
    try {
      await auth.logout()
      setSession({ state: 'anonymous' })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) expired()
      else
        setLogoutError(
          error instanceof Error ? error.message : 'Não foi possível sair.',
        )
    } finally {
      setLogoutBusy(false)
    }
  }
  return (
    <>
      <a className={styles['skip-link']} href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className={styles.header}>
        <span className={styles.brand}>
          <span className={styles['brand-mark']}>
            <PackageCheck size={23} aria-hidden="true" />
          </span>
          <span className={styles['brand-name']}>
            RotaPedido<span aria-hidden="true">.</span>
          </span>
        </span>
        {session.state === 'authenticated' ? (
          <div className={styles['user-menu']}>
            <span className={styles.avatar} aria-hidden="true">
              <UserRound size={18} />
            </span>
            <span className={styles.greeting}>
              Olá, <strong>{session.user.name}</strong>
            </span>
            <Button
              variant="secondary"
              {...(logoutBusy
                ? { loading: true, loadingLabel: 'Saindo…' }
                : {})}
              onClick={() => {
                void logout()
              }}
            >
              <LogOut size={16} aria-hidden="true" /> Sair
            </Button>
          </div>
        ) : (
          <span className={styles.muted}>Seu delivery, organizado.</span>
        )}
      </header>
      <main id="conteudo" tabIndex={-1} className={styles.main}>
        {logoutError && (
          <p role="alert" className={styles.error}>
            {logoutError}
          </p>
        )}
        {session.state === 'loading' && (
          <output>Verificando sua sessão…</output>
        )}
        {session.state === 'error' && (
          <section className={styles.panel}>
            <h1>Não foi possível conectar</h1>
            <p role="alert">{session.message}</p>
            <Button
              onClick={() => {
                setSession({ state: 'loading' })
                void restore()
              }}
            >
              Tentar novamente
            </Button>
          </section>
        )}
        {session.state === 'anonymous' && (
          <>
            {session.message && (
              <p role="alert" className={styles.error}>
                {session.message}
              </p>
            )}
            <AuthForm
              auth={auth}
              onLogin={(user) => {
                setSession({ state: 'authenticated', user })
                setLogoutError('')
              }}
            />
          </>
        )}
        {session.state === 'authenticated' && (
          <OrdersScreen orders={orders} onSessionExpired={expired} />
        )}
      </main>
      <footer className={styles.footer}>
        RotaPedido · Acompanhamento de pedidos de delivery
      </footer>
    </>
  )
}
