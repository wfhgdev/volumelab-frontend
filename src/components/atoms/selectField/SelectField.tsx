import type { SelectHTMLAttributes } from 'react'
import { UNDERLINE_FIELD_CLASSES } from '@/components/atoms/textField/TextField'

export type SelectOption = {
  value: string
  label: string
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  options: readonly SelectOption[]
  placeholder?: string
}

export function SelectField({
  options,
  placeholder,
  value,
  className = '',
  ...props
}: SelectFieldProps) {
  const isEmpty = value === '' || value === undefined

  return (
    <select
      value={value}
      className={`${UNDERLINE_FIELD_CLASSES} cursor-pointer appearance-none pr-6 ${
        isEmpty ? 'text-placeholder' : 'text-white'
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
    </select>
  )
}
