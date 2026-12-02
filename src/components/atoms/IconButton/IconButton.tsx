import type { ButtonHTMLAttributes } from 'react'
import './IconButton.css'

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { label: string }

export function IconButton({ label, className = '', type = 'button', ...props }: IconButtonProps) {
  return <button type={type} aria-label={label} title={label} className={`icon-button ${className}`} {...props} />
}
