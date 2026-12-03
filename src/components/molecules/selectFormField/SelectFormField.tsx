import type { SelectHTMLAttributes } from 'react'
import {
  SelectField,
  type SelectOption,
  type SelectOptionGroup,
} from '@/components/atoms/selectField/SelectField'
import { FieldWrapper } from '@/components/molecules/fieldWrapper/FieldWrapper'

type SelectFormFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  id: string
  label: string
  options: readonly SelectOption[]
  groups?: readonly SelectOptionGroup[]
  placeholder?: string
  error?: string
  showLabel?: boolean
  requiredMark?: boolean
}

export function SelectFormField({
  id,
  label,
  options,
  groups,
  placeholder,
  error,
  showLabel = false,
  requiredMark = false,
  className = '',
  ...props
}: SelectFormFieldProps) {
  const errorId = `${id}-error`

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
        <SelectField
          id={id}
          options={options}
          groups={groups}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
        <span
          className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 pb-2 text-accent-light"
          aria-hidden="true"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </div>
    </FieldWrapper>
  )
}
