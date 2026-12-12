import { useState, type InputHTMLAttributes } from 'react'
import { TextField } from '@/components/atoms/TextField/TextField'
import { FieldWrapper } from '@/components/molecules/FieldWrapper/FieldWrapper'

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string
  label: string
  error?: string
  showLabel?: boolean
  requiredMark?: boolean
  showPasswordToggle?: boolean
}

export function FormField({
  id,
  label,
  error,
  showLabel = false,
  requiredMark = false,
  showPasswordToggle = false,
  type = 'text',
  placeholder,
  className = '',
  ...props
}: FormFieldProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const errorId = `${id}-error`
  const isPasswordType = type === 'password'
  const resolvedType = isPasswordType && showPasswordToggle && isPasswordVisible ? 'text' : type
  const resolvedPlaceholder = placeholder ?? (showLabel ? undefined : label)

  return (
    <FieldWrapper
      id={id}
      label={label}
      error={error}
      showLabel={showLabel}
      requiredMark={requiredMark}
      className={className}
    >
      <div className="relative">
        <TextField
          id={id}
          type={resolvedType}
          placeholder={resolvedPlaceholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={isPasswordType && showPasswordToggle ? 'pr-10' : ''}
          {...props}
        />
        {isPasswordType && showPasswordToggle && (
          <button
            type="button"
            onClick={() => setIsPasswordVisible((prev) => !prev)}
            aria-label={isPasswordVisible ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`}
            aria-pressed={isPasswordVisible}
            className="absolute right-0 top-1/2 flex min-w-6 -translate-y-1/2 justify-center pb-2 text-placeholder transition-colors hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-light"
          >
            {isPasswordVisible ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>
    </FieldWrapper>
  )
}
