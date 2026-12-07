export function hexToRgba(hex: string, alpha: number): string {
  let value = hex.trim()

  if (value.length === 4) {
    value = `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`
  }

  if (!/^#[0-9a-f]{6}$/i.test(value)) {
    return `rgba(0, 0, 0, ${alpha})`
  }

  const r = Number.parseInt(value.slice(1, 3), 16)
  const g = Number.parseInt(value.slice(3, 5), 16)
  const b = Number.parseInt(value.slice(5, 7), 16)

  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}