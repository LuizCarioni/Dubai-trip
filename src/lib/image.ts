"use client"
// Turns any photo the iPhone hands us (HEIC, huge JPEG, PNG screenshot) into a small JPEG that fits the
// Vercel request limit (4.5 MB for the whole JSON body, and base64 adds ~33%).
export const MAX_UPLOAD_BYTES = 2_500_000

type Drawable = { source: CanvasImageSource; width: number; height: number; close?: () => void }

async function decode(file: Blob): Promise<Drawable> {
  // 1) createImageBitmap is fast but on iOS it can reject HEIC or ignore EXIF rotation.
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" })
    return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() }
  } catch {}
  // 2) <img> decodes HEIC on iOS Safari and applies the EXIF orientation.
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = "async"
    img.src = url
    await img.decode()
    return { source: img, width: img.naturalWidth, height: img.naturalHeight }
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

function toJpeg(d: Drawable, maxSide: number, quality: number): Promise<Blob> {
  const scale = Math.min(1, maxSide / Math.max(d.width, d.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(d.width * scale))
  canvas.height = Math.max(1, Math.round(d.height * scale))
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = "#fff" // transparent PNG screenshots would turn black in JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(d.source, 0, 0, canvas.width, canvas.height)
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Não consegui converter a foto"))), "image/jpeg", quality))
}

/** Always returns a JPEG under MAX_UPLOAD_BYTES, or throws a pt-BR error. */
export async function prepareImage(file: Blob): Promise<Blob> {
  let d: Drawable
  try {
    d = await decode(file)
  } catch {
    if (file.type === "image/jpeg" && file.size <= MAX_UPLOAD_BYTES) return file
    throw new Error("Não consegui abrir essa imagem. Tente um print da tela ou uma foto em JPEG.")
  }
  try {
    // Tall screenshots (Arq) need height for legibility, so start at 2000px and step down only if needed.
    for (const [side, q] of [[2000, 0.82], [1600, 0.75], [1280, 0.7], [1024, 0.6]] as const) {
      const out = await toJpeg(d, side, q)
      if (out.size <= MAX_UPLOAD_BYTES) return out
    }
    throw new Error("A foto ficou grande demais mesmo comprimida.")
  } finally {
    d.close?.()
  }
}
