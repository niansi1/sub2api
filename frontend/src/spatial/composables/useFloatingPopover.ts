import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  watch,
  type ComputedRef,
  type Ref
} from 'vue'

export type FloatingAlign = 'start' | 'center' | 'end'
export type FloatingPlacement = 'bottom' | 'top' | 'auto'

export interface UseFloatingPopoverOptions {
  /** Anchor element that opens the popover. Created automatically if omitted. */
  triggerRef?: Ref<HTMLElement | null>
  /** Teleported floating panel element. Created automatically if omitted. */
  panelRef?: Ref<HTMLElement | null>
  /** Additional refs treated as inside clicks (e.g., an outer wrapper around trigger). */
  ignoreRefs?: Array<Ref<HTMLElement | null>>
  /** Horizontal alignment relative to trigger (`'start' | 'center' | 'end'`, default `'end'`). */
  align?: FloatingAlign
  /** Preferred vertical side (`'bottom' | 'top' | 'auto'`, default `'bottom'`). */
  placement?: FloatingPlacement
  /** Gap in px between trigger edge and panel (default `10`). */
  offset?: number
  /** Viewport safety margin in px on all edges (default `12`). */
  margin?: number
  /** Fallback panel width in px before first layout measurement (default `280`). */
  fallbackWidth?: number
  /** Fallback panel height in px before first layout measurement (default `260`). */
  fallbackHeight?: number
  /** Close on global Escape keydown (default `true`). */
  closeOnEscape?: boolean
  /** Close when clicking outside trigger, panel, and ignoreRefs (default `true`). */
  closeOnOutsideClick?: boolean
  /** Return keyboard focus to trigger when closed via Escape (default `true`). */
  restoreFocus?: boolean
  onOpen?: () => void
  onClose?: () => void
}

export interface FloatingPopoverPosition {
  top: number
  left: number
  maxWidth: number
  maxHeight: number
  resolvedPlacement: 'top' | 'bottom'
}

export interface UseFloatingPopoverReturn {
  isOpen: Ref<boolean>
  triggerRef: Ref<HTMLElement | null>
  panelRef: Ref<HTMLElement | null>
  position: Ref<FloatingPopoverPosition>
  floatingStyle: ComputedRef<Record<string, string>>
  open: () => void
  close: (options?: { restoreFocus?: boolean }) => void
  toggle: () => void
  updatePosition: () => void
}

export function useFloatingPopover(
  options: UseFloatingPopoverOptions = {}
): UseFloatingPopoverReturn {
  const {
    triggerRef = ref<HTMLElement | null>(null),
    panelRef = ref<HTMLElement | null>(null),
    ignoreRefs = [],
    align = 'end',
    placement = 'bottom',
    offset = 10,
    margin = 12,
    fallbackWidth = 280,
    fallbackHeight = 260,
    closeOnEscape = true,
    closeOnOutsideClick = true,
    restoreFocus = true,
    onOpen,
    onClose
  } = options

  const isOpen = ref(false)
  const position = ref<FloatingPopoverPosition>({
    top: margin,
    left: margin,
    maxWidth: Math.max(200, fallbackWidth),
    maxHeight: Math.max(200, fallbackHeight),
    resolvedPlacement: placement === 'top' ? 'top' : 'bottom'
  })

  const floatingStyle = computed<Record<string, string>>(() => ({
    position: 'fixed',
    top: `${position.value.top}px`,
    left: `${position.value.left}px`,
    maxWidth: `${position.value.maxWidth}px`,
    maxHeight: `${position.value.maxHeight}px`
  }))

  let listenersAttached = false

  function updatePosition(): void {
    if (typeof window === 'undefined' || !triggerRef.value) return

    const vw = window.innerWidth || 375
    const vh = window.innerHeight || 800
    const rect = triggerRef.value.getBoundingClientRect()

    const maxWidth = Math.max(200, vw - margin * 2)
    const maxHeight = Math.max(160, vh - margin * 2)
    const rawW = panelRef.value?.offsetWidth || fallbackWidth
    const rawH = panelRef.value?.offsetHeight || fallbackHeight
    const panelW = Math.min(rawW, maxWidth)
    const panelH = Math.min(rawH, maxHeight)

    let preferredLeft: number
    if (align === 'start') {
      preferredLeft = rect.left
    } else if (align === 'center') {
      preferredLeft = rect.left + rect.width / 2 - panelW / 2
    } else {
      preferredLeft = rect.right - panelW
    }

    const clampedLeft = Math.max(margin, Math.min(preferredLeft, vw - panelW - margin))

    const spaceBelow = vh - rect.bottom - offset - margin
    const spaceAbove = rect.top - offset - margin
    let resolvedPlacement: 'top' | 'bottom'
    if (placement === 'top') {
      resolvedPlacement = 'top'
    } else if (placement === 'auto') {
      resolvedPlacement = spaceBelow < panelH && spaceAbove > spaceBelow ? 'top' : 'bottom'
    } else {
      resolvedPlacement = 'bottom'
    }

    const preferredTop =
      resolvedPlacement === 'top' ? rect.top - panelH - offset : rect.bottom + offset
    const clampedTop = Math.max(margin, Math.min(preferredTop, Math.max(margin, vh - panelH - margin)))

    position.value = {
      top: Math.round(clampedTop),
      left: Math.round(clampedLeft),
      maxWidth: Math.round(maxWidth),
      maxHeight: Math.round(maxHeight),
      resolvedPlacement
    }
  }

  function isInsidePopover(target: Node): boolean {
    if (triggerRef.value?.contains(target)) return true
    if (panelRef.value?.contains(target)) return true
    for (const extraRef of ignoreRefs) {
      if (extraRef.value?.contains(target)) return true
    }
    return false
  }

  function handleDocumentClick(event: MouseEvent): void {
    if (!isOpen.value || !closeOnOutsideClick) return
    const target = event.target as Node | null
    if (!target || isInsidePopover(target)) return
    close({ restoreFocus: false })
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (!isOpen.value || !closeOnEscape) return
    if (event.key === 'Escape') {
      event.stopPropagation()
      close({ restoreFocus })
    }
  }

  function handleViewportChange(): void {
    if (isOpen.value) {
      updatePosition()
    }
  }

  function attachListeners(): void {
    if (listenersAttached || typeof window === 'undefined' || typeof document === 'undefined') {
      return
    }
    listenersAttached = true
    if (closeOnOutsideClick) {
      document.addEventListener('click', handleDocumentClick)
    }
    if (closeOnEscape) {
      window.addEventListener('keydown', handleKeydown)
    }
    window.addEventListener('resize', handleViewportChange, { passive: true })
    window.addEventListener('scroll', handleViewportChange, { passive: true, capture: true })
  }

  function detachListeners(): void {
    if (!listenersAttached) return
    listenersAttached = false
    if (typeof document !== 'undefined') {
      document.removeEventListener('click', handleDocumentClick)
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', handleKeydown)
      window.removeEventListener('resize', handleViewportChange)
      window.removeEventListener('scroll', handleViewportChange, true)
    }
  }

  function open(): void {
    if (isOpen.value) {
      updatePosition()
      return
    }
    isOpen.value = true
  }

  function close(closeOpts?: { restoreFocus?: boolean }): void {
    if (!isOpen.value) return
    isOpen.value = false
    if (closeOpts?.restoreFocus) {
      triggerRef.value?.focus?.()
    }
  }

  function toggle(): void {
    if (isOpen.value) {
      close({ restoreFocus: false })
    } else {
      open()
    }
  }

  watch(
    isOpen,
    (nowOpen) => {
      if (nowOpen) {
        updatePosition()
        attachListeners()
        onOpen?.()
        void nextTick(updatePosition)
      } else {
        detachListeners()
        onClose?.()
      }
    },
    { flush: 'sync' }
  )

  onBeforeUnmount(() => {
    detachListeners()
  })

  return {
    isOpen,
    triggerRef,
    panelRef,
    position,
    floatingStyle,
    open,
    close,
    toggle,
    updatePosition
  }
}
