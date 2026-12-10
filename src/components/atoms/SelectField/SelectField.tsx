import type { SelectHTMLAttributes } from 'react'
import { UNDERLINE_FIELD_CLASSES } from '@/components/atoms/TextField/TextField'

export type SelectOption = {
  value: string
  label: string
}

export type SelectOptionGroup = {
  label: string
  options: readonly SelectOption[]
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  options: readonly SelectOption[]
  groups?: readonly SelectOptionGroup[]
  placeholder?: string
}

export function SelectField({
  options,
  groups = [],
  placeholder,
  value,
  className = '',
  ...props
}: SelectFieldProps) {
  const isPlaceholderActive = Boolean(placeholder) && (value === '' || value === undefined)

  return (
    <select
      value={value}
      className={`${UNDERLINE_FIELD_CLASSES} cursor-pointer appearance-none pr-6 ${
        isPlaceholderActive ? 'text-placeholder' : 'text-white'
      } ${className}`}
      {...props}
    >
      {placeholder && (
        <option value="" disabled className="bg-surface text-placeholder">
          {placeholder}
        </option>
      )}
      {options.map((option) => (
        <option key={option.value} value={option.value} className="bg-surface text-white">
          {option.label}
        </option>
      ))}
      {groups.map((group) => (
        <optgroup
          key={group.label}
          label={group.label}
          className="bg-surface text-muted"
        >
          {group.options.map((option) => (
            <option key={option.value} value={option.value} className="bg-surface text-white">
              {option.label}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}
