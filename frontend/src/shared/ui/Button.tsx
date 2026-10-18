import type { ComponentPropsWithoutRef } from 'react'
import styles from './Button.module.css'

type ButtonState =
  | { loading: true; loadingLabel: string }
  | { loading?: false; loadingLabel?: never }

export type ButtonProps = Omit<
  ComponentPropsWithoutRef<'button'>,
  'aria-busy'
> &
  ButtonState & {
    variant?: 'primary' | 'secondary'
  }

export function Button({
  children,
  className,
  disabled,
  loading,
  loadingLabel,
  type = 'button',
  variant = 'primary',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={[styles.button, styles[variant], className]
        .filter(Boolean)
        .join(' ')}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? loadingLabel : children}
    </button>
  )
}
