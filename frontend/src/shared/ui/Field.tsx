import { useId } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import styles from './Field.module.css'
export type FieldProps = Omit<ComponentPropsWithRef<'input'>, 'id'> & {
  label: string
  hint?: string | undefined
  leading?: ReactNode
  trailing?: ReactNode
}
export function Field({
  label,
  hint,
  leading,
  trailing,
  ...props
}: FieldProps) {
  const id = useId()
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div
        className={styles.control}
        data-leading={Boolean(leading) || undefined}
        data-trailing={Boolean(trailing) || undefined}
      >
        {leading && (
          <span className={styles.leading} aria-hidden="true">
            {leading}
          </span>
        )}
        <input
          {...props}
          id={id}
          aria-describedby={hint ? id + '-hint' : undefined}
        />
        {trailing && <span className={styles.trailing}>{trailing}</span>}
      </div>
      {hint && <small id={id + '-hint'}>{hint}</small>}
    </div>
  )
}
