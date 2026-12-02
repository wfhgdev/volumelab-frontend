import type { InputHTMLAttributes } from 'react'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement>

export const UNDERLINE_FIELD_CLASSES =
  'w-full border-0 border-b border-accent-light bg-transparent pb-2 text-base tracking-[0.05em] text-white placeholder:text-placeholder focus:outline-none focus-visible:border-b-2 aria-[invalid=true]:border-danger'

export function TextField({ className = '', ...props }: TextFieldProps) {
  return <input className={`${UNDERLINE_FIELD_CLASSES} ${className}`} {...props} />
}
