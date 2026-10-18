import { useState } from 'react'
import { Button } from '../shared/ui/Button'
import styles from './App.module.css'

export default function App() {
  const [showSteps, setShowSteps] = useState(false)

  return (
    <>
      <a className={styles['skip-link']} href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className={styles.header}>
        <span className={styles.brand}>
          RotaPedido<span aria-hidden="true">.</span>
        </span>
        <span className={styles.badge}>Em desenvolvimento</span>
      </header>
      <main id="conteudo" tabIndex={-1} className={styles.main}>
        <div className={styles.hero}>
          <p className={styles.eyebrow}>MINI RASTREADOR DE PEDIDOS</p>
          <h1 className={styles.title}>Cada pedido, do preparo à entrega.</h1>
          <p className={styles.description}>
            Um lugar para organizar as entregas e acompanhar o caminho de cada
            pedido.
          </p>
        </div>
        <section aria-labelledby="progress-title" className={styles.card}>
          <span className={styles.marker} aria-hidden="true">
            01
          </span>
          <div className={styles['card-content']}>
            <h2 id="progress-title" className={styles.subtitle}>
              Estamos preparando tudo
            </h2>
            <p className={styles.description}>
              O sistema está em construção. Em breve, você poderá acessar sua
              conta, cadastrar pedidos e acompanhar as entregas.
            </p>
            <Button
              aria-expanded={showSteps}
              aria-controls="proximas-etapas"
              onClick={() => setShowSteps((current) => !current)}
              variant="secondary"
            >
              {showSteps ? 'Ocultar próximas etapas' : 'Ver próximas etapas'}
            </Button>
            <div id="proximas-etapas" hidden={!showSteps}>
              <ol className={styles.steps}>
                <li>Crie sua conta e entre com segurança.</li>
                <li>Cadastre o cliente, os itens e o endereço de entrega.</li>
                <li>Acompanhe e atualize o status de cada pedido.</li>
              </ol>
            </div>
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        RotaPedido · Mini rastreador de pedidos de delivery
      </footer>
    </>
  )
}
