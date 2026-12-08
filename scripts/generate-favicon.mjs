import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const masterPath = join(root, 'assets', 'favicon', 'favicon-master.png')
const publicDir = join(root, 'public')

const ICO_SIZES = [16, 32, 48, 64]
const PNG_SIZES = [
  { size: 16, filename: 'favicon-16x16.png' },
  { size: 32, filename: 'favicon-32x32.png' },
]
const APPLE_SIZE = { size: 180, filename: 'apple-touch-icon.png' }

function pngSize(entrySize) {
  return entrySize >= 256 ? 0 : entrySize
}

function buildIco(pngBuffers) {
  const count = pngBuffers.length
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(count, 4)

  const directory = Buffer.alloc(16 * count)
  let offset = 6 + 16 * count

  pngBuffers.forEach(({ size, buffer }, index) => {
    const base = index * 16
    directory.writeUInt8(pngSize(size), base)
    directory.writeUInt8(pngSize(size), base + 1)
    directory.writeUInt8(0, base + 2)
    directory.writeUInt8(0, base + 3)
    directory.writeUInt16LE(1, base + 4)
    directory.writeUInt16LE(32, base + 6)
    directory.writeUInt32LE(buffer.length, base + 8)
    directory.writeUInt32LE(offset, base + 12)
    offset += buffer.length
  })

  return Buffer.concat([header, directory, ...pngBuffers.map(entry => entry.buffer)])
}

async function inspectIco(buffer) {
  if (buffer.readUInt16LE(0) !== 0 || buffer.readUInt16LE(2) !== 1) {
    throw new Error('favicon.ico header invalid')
  }

  const count = buffer.readUInt16LE(4)
  if (count !== ICO_SIZES.length) {
    throw new Error(`favicon.ico expected ${ICO_SIZES.length} entries, got ${count}`)
  }

  const entries = []
  for (let index = 0; index < count; index += 1) {
    const base = 6 + index * 16
    const width = buffer.readUInt8(base) || 256
    const height = buffer.readUInt8(base + 1) || 256
    const bitCount = buffer.readUInt16LE(base + 6)
    const bytes = buffer.readUInt32LE(base + 8)
    const offset = buffer.readUInt32LE(base + 12)

    if (buffer.subarray(offset, offset + 8).toString('hex') !== '89504e470d0a1a0a') {
      throw new Error(`favicon.ico entry ${width}x${height} is not PNG`)
    }

    entries.push({ width, height, bitCount, bytes })
  }

  return entries
}

async function main() {
  const master = await sharp(masterPath).metadata()

  if (!master.width || !master.height || master.width !== master.height || master.width < 512) {
    throw new Error('favicon-master.png must be a square image at least 512x512')
  }

  await mkdir(publicDir, { recursive: true })

  const icoEntries = []
  for (const size of ICO_SIZES) {
    const buffer = await sharp(masterPath)
      .resize(size, size, { fit: 'cover' })
      .png({ compressionLevel: 9 })
      .toBuffer()

    icoEntries.push({ size, buffer })
  }

  await writeFile(join(publicDir, 'favicon.ico'), buildIco(icoEntries))

  for (const { size, filename } of PNG_SIZES) {
    const buffer = await sharp(masterPath)
      .resize(size, size, { fit: 'cover' })
      .png({ compressionLevel: 9 })
      .toBuffer()

    await writeFile(join(publicDir, filename), buffer)

    const meta = await sharp(buffer).metadata()
    console.log(`${filename}: ${meta.width}x${meta.height}`)
  }

  const appleBuffer = await sharp(masterPath)
    .resize(APPLE_SIZE.size, APPLE_SIZE.size, { fit: 'cover' })
    .flatten({ background: '#ffffff' })
    .png({ compressionLevel: 9 })
    .toBuffer()

  await writeFile(join(publicDir, APPLE_SIZE.filename), appleBuffer)

  const appleMeta = await sharp(appleBuffer).metadata()
  console.log(`${APPLE_SIZE.filename}: ${appleMeta.width}x${appleMeta.height}`)

  const ico = await readFile(join(publicDir, 'favicon.ico'))
  const entries = await inspectIco(ico)
  console.log(`favicon.ico: type=1, count=${entries.length}, entries=${entries.map(entry => `${entry.width}x${entry.height}/${entry.bitCount}bpp`).join(', ')}`)

  console.log(`favicon source: ${masterPath}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})