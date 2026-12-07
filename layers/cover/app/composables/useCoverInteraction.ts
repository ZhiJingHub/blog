import type { CoverState } from './useCoverState'

interface PointerPosition {
  x: number
  y: number
}

interface CoverInteractionActions {
  setBackgroundFile: (file: File) => void
}

export function useCoverInteraction(state: CoverState, actions: CoverInteractionActions) {
  const isDragging = ref(false)
  const isDragOver = ref(false)

  const activePointers = new Map<number, PointerPosition>()
  let dragStartX = 0
  let dragStartY = 0
  let initialImageX = 0
  let initialImageY = 0
  let initialPinchDistance = 0
  let initialScale = 1

  function handlePointerDown(event: PointerEvent) {
    if (!state.background.image) return

    event.preventDefault()

    const target = event.currentTarget as Element
    target.setPointerCapture?.(event.pointerId)
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (activePointers.size === 1) {
      isDragging.value = true
      dragStartX = event.clientX
      dragStartY = event.clientY
      initialImageX = state.background.x
      initialImageY = state.background.y
    }
    else if (activePointers.size === 2) {
      isDragging.value = false
      const points = Array.from(activePointers.values())
      initialPinchDistance = Math.hypot(points[1]!.x - points[0]!.x, points[1]!.y - points[0]!.y)
      initialScale = state.background.scale
    }
  }

  function handlePointerMove(event: PointerEvent) {
    if (!state.background.image || !activePointers.has(event.pointerId)) return

    event.preventDefault()
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (activePointers.size === 2) {
      const points = Array.from(activePointers.values())
      const distance = Math.hypot(points[1]!.x - points[0]!.x, points[1]!.y - points[0]!.y)

      if (initialPinchDistance > 0) {
        const factor = distance / initialPinchDistance
        state.background.scale = Math.min(10, Math.max(0.1, initialScale * factor))
      }
    }
    else if (activePointers.size === 1 && isDragging.value) {
      state.background.x = initialImageX + (event.clientX - dragStartX) / state.background.scale
      state.background.y = initialImageY + (event.clientY - dragStartY) / state.background.scale
    }
  }

  function handlePointerUp(event: PointerEvent) {
    activePointers.delete(event.pointerId)
    ;(event.currentTarget as Element).releasePointerCapture?.(event.pointerId)

    if (activePointers.size < 2) initialPinchDistance = 0
    if (activePointers.size === 0) isDragging.value = false
  }

  function handleWheel(event: WheelEvent) {
    if (!state.background.image) return

    event.preventDefault()

    const factor = 1.1
    state.background.scale = Math.min(
      10,
      Math.max(0.1, event.deltaY < 0 ? state.background.scale * factor : state.background.scale / factor),
    )
  }

  function handleDragOver(event: DragEvent) {
    event.preventDefault()
    isDragOver.value = true
  }

  function handleDragLeave(event: DragEvent) {
    event.preventDefault()
    isDragOver.value = false
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault()
    isDragOver.value = false

    const file = event.dataTransfer?.files?.[0]
    if (file?.type.startsWith('image/')) actions.setBackgroundFile(file)
  }

  function handleFileInput(event: Event) {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]

    if (file?.type.startsWith('image/')) actions.setBackgroundFile(file)

    input.value = ''
  }

  return {
    isDragging,
    isDragOver,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleWheel,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileInput,
  }
}