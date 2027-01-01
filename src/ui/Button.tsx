// The app's text buttons: plain, or primary (the main action); either red when it
// deletes. A button, not a submit, unless it says so.
import type { ButtonHTMLAttributes } from 'react'
import './Button.css'

export function Button({
  variant = 'plain',
  danger = false,
  type = 'button',
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & {
  variant?: 'plain' | 'primary'
  danger?: boolean
}) {
  const className = `button button-${variant}${danger ? ' button-danger' : ''}`
  return <button type={type} className={className} {...rest} />
}
