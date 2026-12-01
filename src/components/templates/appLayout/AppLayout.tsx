import type { ReactNode } from 'react'

type AppLayoutProps = {
  children: ReactNode
  header?: ReactNode
  footer?: ReactNode
}

export function AppLayout({ children, header, footer }: AppLayoutProps) {
  return (
    <div className="min-h-dvh bg-bg text-white">
      <div
        className={`mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-6 ${
          footer ? 'pb-28' : 'pb-8'
        }`}
      >
        {header && <header className="mb-6 flex items-center gap-3">{header}</header>}
        <main className="flex flex-1 flex-col gap-4">{children}</main>
      </div>
      {footer && (
        <div className="fixed inset-x-0 bottom-0 border-t border-divider/60 bg-bg/95 px-5 py-4 backdrop-blur-sm">
          <div className="mx-auto w-full max-w-md">{footer}</div>
        </div>
      )}
    </div>
  )
}
