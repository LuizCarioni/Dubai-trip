"use client"
import type { PDFDocumentProxy } from "pdfjs-dist"

// iOS home-screen apps can't open a blob PDF in a new window, so pages are drawn in the app with pdf.js.
// It is loaded only when needed; the service worker then keeps it for offline use.
const workerUrl = () => new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString()

async function load() {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs")
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl()
  return pdfjs
}

/** Fetches the PDF code ahead of time so a saved policy opens without internet. */
export async function preloadPdf() {
  await Promise.all([load(), fetch(workerUrl())])
}

export async function openPdf(blob: Blob): Promise<{ doc: PDFDocumentProxy; close: () => void }> {
  const pdfjs = await load()
  const task = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) })
  try {
    return { doc: await task.promise, close: () => void task.destroy() }
  } catch (e) {
    void task.destroy()
    throw e
  }
}

export async function firstPageText(doc: PDFDocumentProxy) {
  const content = await (await doc.getPage(1)).getTextContent()
  return content.items.map((i) => ("str" in i ? i.str : "")).join(" ")
}
