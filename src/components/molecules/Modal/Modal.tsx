import { useEffect, useRef, type MouseEvent, type ReactNode, type RefObject } from 'react'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export type ModalPlacement = 'sheet' | 'center'

type ModalProps = {
  open: boolean
  onClose: () => void
  titleId: string
  children: ReactNode
  initialFocusRef?: RefObject<HTMLElement | null>
  placement?: ModalPlacement
  disableClose?: boolean
  className?: string
}

function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) {
    return []
  }
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      !element.hasAttribute('disabled') &&
      element.getAttribute('aria-hidden') !== 'true' &&
      (element.offsetParent !== null || element.getClientRects().length > 0),
  )
}

export function Modal({
  open,
  onClose,
  titleId,
  children,
  initialFocusRef,
  placement = 'sheet',
  disableClose = false,
  className = '',
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const pointerDownOnBackdropRef = useRef(false)
  const onCloseRef = useRef(onClose)
  const disableCloseRef = useRef(disableClose)
  const initialFocusTargetRef = useRef(initialFocusRef)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    disableCloseRef.current = disableClose
  }, [disableClose])

  useEffect(() => {
    initialFocusTargetRef.current = initialFocusRef
  }, [initialFocusRef])

  useEffect(() => {
    if (!open) {
      return
    }

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const explicitTarget = initialFocusTargetRef.current?.current
    if (explicitTarget) {
      explicitTarget.focus()
    } else {
      const focusable = getFocusableElements(panelRef.current)
      ;(focusable[0] ?? panelRef.current)?.focus()
    }

    function handleDocumentKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (event.defaultPrevented || disableCloseRef.current) {
          return
        }
        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab') {
        return
      }

      const focusable = getFocusableElements(panelRef.current)
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const activeElement = document.activeElement

      if (event.shiftKey) {
        if (
          activeElement === first ||
          activeElement === panelRef.current ||
          !panelRef.current?.contains(activeElement)
        ) {
          event.preventDefault()
          last.focus()
        }
        return
      }

      if (activeElement === last || !panelRef.current?.contains(activeElement)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleDocumentKeyDown)

    return () => {
      document.removeEventListener('keydown', handleDocumentKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus && previousFocus.isConnected) {
        previousFocus.focus()
      }
    }
  }, [open])

  if (!open) {
    return null
  }

  function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>) {
    pointerDownOnBackdropRef.current = event.target === event.currentTarget
  }

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (
      pointerDownOnBackdropRef.current &&
      event.target === event.currentTarget &&
      !disableClose
    ) {
      onClose()
    }
    pointerDownOnBackdropRef.current = false
  }

  const overlayAlignment =
    placement === 'center'
      ? 'items-center justify-center p-4'
      : 'items-end justify-center sm:items-center sm:p-4'

  const panelDimensions =
    placement === 'center'
      ? 'w-[min(92vw,420px)] rounded-[20px]'
      : 'w-full rounded-t-[20px] sm:max-w-md sm:rounded-[20px]'

  return (
    <div
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
      className={`fixed inset-0 z-50 flex bg-black/72 backdrop-blur-[2px] ${overlayAlignment}`}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`flex max-h-[85dvh] flex-col overflow-hidden border border-line bg-surface text-white shadow-2xl focus:outline-none ${panelDimensions} ${className}`.trim()}
      >
        {children}
      </div>
    </div>
  )
}
