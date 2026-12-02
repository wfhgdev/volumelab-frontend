import type { ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'primary' | 'outline'
export type ButtonSize = 'md' | 'sm'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-light',
  outline: 'border border-accent bg-transparent text-accent hover:bg-accent-soft',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'h-[50px] w-full text-xl tracking-[0.04em]',
  sm: 'h-10 w-full text-sm tracking-[0.02em]',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`cursor-pointer rounded-[30px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    />
  )
}
export default Button
