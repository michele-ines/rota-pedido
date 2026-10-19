import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Orders } from '../application/Orders'
import type { Order } from '../domain/order'
import { Field } from '../../../shared/ui/Field'
import { Button } from '../../../shared/ui/Button'
import styles from '../../../shared/styles/Screen.module.css'

export function OrderForm({
  orders,
  onCreated,
  onCancel,
  onFailure,
}: {
  orders: Orders
  onCreated(order: Order): void
  onCancel(): void
  onFailure(error: unknown): void
}) {
  const customerRef = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState([
    { id: crypto.randomUUID(), description: '', quantity: '1' },
  ])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    customerRef.current?.focus()
  }, [])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')
    setBusy(true)
    try {
      const order = await orders.create({
        customer: String(data.get('customer') ?? '').trim(),
        deliveryAddress: String(data.get('address') ?? '').trim(),
        items: items.map(({ description, quantity }) => ({
          description: description.trim(),
          quantity: Number(quantity),
        })),
      })
      onCreated(order)
    } catch (failure) {
      onFailure(failure)
      setError(
        failure instanceof Error
          ? failure.message
          : 'Não foi possível salvar o pedido.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className={styles.panel} aria-labelledby="new-title">
      <h2 id="new-title">Novo pedido</h2>
      <p className={styles.muted}>
        Informe os dados da entrega. O pedido começará como Recebido.
      </p>
      <form
        onSubmit={(event) => {
          void submit(event)
        }}
      >
        <fieldset disabled={busy} className={styles.fields}>
          <legend className={styles.sr}>Dados do pedido</legend>
          <Field
            label="Cliente"
            name="customer"
            ref={customerRef}
            autoComplete="name"
            minLength={2}
            maxLength={100}
            required
          />
          <Field
            label="Endereço de entrega"
            name="address"
            autoComplete="street-address"
            minLength={5}
            maxLength={500}
            required
            hint="Inclua número e complemento, se necessário."
          />
          <fieldset className={styles['item-fields']}>
            <legend>Itens do pedido</legend>
            {items.map((item, index) => (
              <div className={styles['item-row']} key={item.id}>
                <Field
                  label={'Item ' + (index + 1)}
                  value={item.description}
                  maxLength={150}
                  required
                  onChange={(event) =>
                    setItems((current) =>
                      current.map((entry) =>
                        entry.id === item.id
                          ? { ...entry, description: event.target.value }
                          : entry,
                      ),
                    )
                  }
                />
                <Field
                  label={'Quantidade do item ' + (index + 1)}
                  type="number"
                  min={1}
                  max={99}
                  step={1}
                  required
                  value={item.quantity}
                  onChange={(event) =>
                    setItems((current) =>
                      current.map((entry) =>
                        entry.id === item.id
                          ? { ...entry, quantity: event.target.value }
                          : entry,
                      ),
                    )
                  }
                />
                <Button
                  variant="secondary"
                  disabled={items.length === 1}
                  aria-label={'Remover item ' + (index + 1)}
                  onClick={() =>
                    setItems((current) =>
                      current.filter((entry) => entry.id !== item.id),
                    )
                  }
                >
                  Remover
                </Button>
              </div>
            ))}
            <Button
              variant="secondary"
              disabled={items.length >= 20}
              onClick={() =>
                setItems((current) => [
                  ...current,
                  { id: crypto.randomUUID(), description: '', quantity: '1' },
                ])
              }
            >
              Adicionar item
            </Button>
          </fieldset>
          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <Button
              type="submit"
              {...(busy
                ? { loading: true, loadingLabel: 'Salvando pedido…' }
                : {})}
            >
              Salvar pedido
            </Button>
            <Button variant="secondary" onClick={onCancel}>
              Cancelar criação
            </Button>
          </div>
        </fieldset>
      </form>
    </section>
  )
}
