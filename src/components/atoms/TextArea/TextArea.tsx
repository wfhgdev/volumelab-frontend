import type { TextareaHTMLAttributes } from 'react'

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement>

export function TextArea({ className = '', rows = 3, ...props }: TextAreaProps) {
  return (
    <textarea
      rows={rows}
      className={`w-full resize-y rounded-xl border border-line bg-surface-2/60 px-3.5 py-2.5 font-sans text-sm leading-relaxed text-white placeholder:text-placeholder transition-colors focus:outline-none focus-visible:border-accent-light aria-[invalid=true]:border-danger ${className}`.trim()}
      {...props}
    />
  )
}
