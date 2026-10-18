import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Não foi possível inicializar a aplicação.')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
