import type { ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'primary' | 'outline' | 'danger'
export type ButtonSize = 'md' | 'sm' | 'compact' | 'cta'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  danger: 'bg-danger text-on-accent hover:opacity-90 focus-visible:outline-danger',
  primary: 'bg-accent text-on-accent hover:bg-accent-light',
  outline: 'border border-accent bg-transparent text-accent hover:bg-accent-soft',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'h-[50px] rounded-[30px] text-xl font-medium tracking-[0.04em]',
  sm: 'h-10 rounded-[30px] text-sm font-medium tracking-[0.02em]',
  compact: 'h-11 rounded-[22px] px-[14px] text-[13px] font-semibold',
  cta: 'h-12 rounded-3xl text-[15px] font-semibold',
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = true,
  className = '',
  ...props
}: ButtonProps) {
  const widthClass = fullWidth ? 'w-full' : 'w-auto'

  return (
    <button
      className={`cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-60 ${widthClass} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...props}
    />
  )
}
export default Button
