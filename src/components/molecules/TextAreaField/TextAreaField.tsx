import type { TextareaHTMLAttributes } from 'react'
import { TextArea } from '@/components/atoms/TextArea/TextArea'
import { FieldWrapper } from '@/components/molecules/fieldWrapper/FieldWrapper'

type TextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  id: string
  label: string
  error?: string
  showLabel?: boolean
  requiredMark?: boolean
}

export function TextAreaField({
  id,
  label,
  error,
  showLabel = true,
  requiredMark = false,
  className = '',
  ...props
}: TextAreaFieldProps) {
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
      <TextArea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
    </FieldWrapper>
  )
}
