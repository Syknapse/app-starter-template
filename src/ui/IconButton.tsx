// A round button with only an icon: its label is for screen readers. A button, not a
// submit, unless it says so.
import type { ComponentProps } from 'react'
import './IconButton.css'

export function IconButton({
  label,
  className,
  type = 'button',
  ...rest
}: Omit<ComponentProps<'button'>, 'aria-label'> & { label: string }) {
  return (
    <button
      type={type}
      className={className ? `icon-button ${className}` : 'icon-button'}
      aria-label={label}
      {...rest}
    />
  )
}
