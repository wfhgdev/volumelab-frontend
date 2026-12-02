import type { ReactNode } from 'react'

export type AppLayoutProps = {
  header?: ReactNode
  children: ReactNode
  footer?: ReactNode
  className?: string
  mainClassName?: string
}

export function AppLayout({
  header,
  children,
  footer,
  className = '',
  mainClassName = '',
}: AppLayoutProps) {
  return (
    <div
      className={`mx-auto flex min-h-dvh w-full max-w-md flex-col bg-bg px-5 text-white ${className}`.trim()}
    >
      {header && <div className="pt-6">{header}</div>}
      <main className={`flex min-h-0 flex-1 flex-col ${mainClassName}`.trim()}>{children}</main>
      {footer && (
        <footer className="sticky bottom-0 bg-bg/95 pb-6 pt-4 backdrop-blur-sm">
          {footer}
        </footer>
      )}
    </div>
  )
}
