import { useEffect, useRef, type KeyboardEvent } from 'react'

type SearchBarProps = {
  id: string
  value: string
  label: string
  placeholder: string
  onChange: (value: string) => void
  onClose: () => void
  className?: string
}

export function SearchBar({
  id,
  value,
  label,
  placeholder,
  onChange,
  onClose,
  className = '',
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = `${id}-input`

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Escape') {
      return
    }
    event.preventDefault()
    if (value.length > 0) {
      onChange('')
      return
    }
    onClose()
  }

  function handleClearOrClose() {
    if (value.length > 0) {
      onChange('')
      inputRef.current?.focus()
      return
    }
    onClose()
  }

  return (
    <div
      id={id}
      role="search"
      className={`flex items-center gap-2.5 rounded-full border border-line bg-surface px-4 py-2.5 transition-colors focus-within:border-accent-light ${className}`.trim()}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0 text-muted"
      >
        <circle cx="11" cy="11" r="7" />
        <line x1="20" y1="20" x2="16.65" y2="16.65" />
      </svg>

      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>

      <input
        ref={inputRef}
        id={inputId}
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-placeholder focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />

      <button
        type="button"
        onClick={handleClearOrClose}
        aria-label={value.length > 0 ? 'Limpiar búsqueda' : 'Cerrar búsqueda'}
        className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  )
}
