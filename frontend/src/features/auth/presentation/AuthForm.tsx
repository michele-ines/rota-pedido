import { Mail, UserRound, ArrowRight } from 'lucide-react'
import { PasswordField } from '../../../shared/ui/PasswordField'
import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Auth } from '../application/Auth'
import type { User } from '../domain/auth'
import { ApiError } from '../../../shared/application/ApiError'
import { Button } from '../../../shared/ui/Button'
import { Field } from '../../../shared/ui/Field'
import styles from '../../../shared/styles/Screen.module.css'

export function AuthForm({
  auth,
  onLogin,
}: {
  auth: Auth
  onLogin(user: User): void
}) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') ?? '').trim()
    const password = String(data.get('password') ?? '')
    setBusy(true)
    setError('')
    try {
      const user =
        mode === 'login'
          ? await auth.login({ email, password })
          : await auth.register({
              email,
              password,
              name: String(data.get('name') ?? '').trim(),
            })
      onLogin(user)
    } catch (failure) {
      setError(
        failure instanceof ApiError && failure.status === 401
          ? 'E-mail ou senha inválidos.'
          : failure instanceof Error
            ? failure.message
            : 'Não foi possível entrar.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className={styles['auth-layout']}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>DO PREPARO À ENTREGA</p>
        <h1 className={styles['hero-title']}>Cada pedido no caminho certo.</h1>
        <p className={styles.muted}>
          Organize seus pedidos, acompanhe o preparo e mantenha cada entrega em
          dia.
        </p>
        <ol className={styles.benefits}>
          <li>Cadastre cliente, itens e endereço.</li>
          <li>Acompanhe cada etapa da entrega.</li>
          <li>Atualize os pedidos em um só lugar.</li>
        </ol>
      </div>
      <section className={styles.panel} aria-labelledby="auth-title">
        <p className={styles.eyebrow}>BEM-VINDO AO ROTAPEDIDO</p>
        <h2 id="auth-title">
          {mode === 'login' ? 'Acesse sua conta' : 'Crie sua conta'}
        </h2>
        <p className={styles.muted}>
          {mode === 'login'
            ? 'Entre para acompanhar seus pedidos.'
            : 'Preencha seus dados para começar.'}
        </p>
        <form
          onSubmit={(event) => {
            void submit(event)
          }}
        >
          <fieldset className={styles.fields} disabled={busy}>
            <legend className={styles.sr}>
              {mode === 'login' ? 'Dados de acesso' : 'Dados de cadastro'}
            </legend>
            {mode === 'register' && (
              <Field
                key="name"
                label="Nome"
                leading={<UserRound size={18} />}
                name="name"
                autoComplete="name"
                minLength={2}
                maxLength={100}
                required
              />
            )}
            <Field
              label="E-mail"
              leading={<Mail size={18} />}
              name="email"
              type="email"
              autoComplete="username"
              maxLength={254}
              required
            />
            <PasswordField
              key={mode}
              label="Senha"
              name="password"
              autoComplete={
                mode === 'login' ? 'current-password' : 'new-password'
              }
              minLength={mode === 'register' ? 12 : 1}
              maxLength={72}
              required
              hint={
                mode === 'register'
                  ? 'Use pelo menos 12 caracteres e até 72 bytes. Acentos podem ocupar mais de um byte.'
                  : undefined
              }
            />
            {error && (
              <p role="alert" className={styles.error}>
                {error}
              </p>
            )}
            <Button
              type="submit"
              {...(busy ? { loading: true, loadingLabel: 'Aguarde…' } : {})}
            >
              {mode === 'login' ? 'Entrar' : 'Criar conta'}{' '}
              <ArrowRight size={18} aria-hidden="true" />
            </Button>
          </fieldset>
        </form>
        <p className={styles.switcher}>
          {mode === 'login' ? 'Ainda não tem conta?' : 'Já tem uma conta?'}{' '}
          <button
            disabled={busy}
            className={styles['text-button']}
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login')
              setError('')
            }}
          >
            {mode === 'login' ? 'Cadastre-se' : 'Entrar na minha conta'}
          </button>
        </p>
      </section>
    </div>
  )
}
