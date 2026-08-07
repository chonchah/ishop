import { toBlob } from 'html-to-image'

export const TICKET_WIDTH_PX = 464

export async function downloadTicketPng(node: HTMLElement, fileName: string): Promise<void> {
  await document.fonts.ready
  const blob = await toBlob(node, {
    pixelRatio: 1,
    backgroundColor: '#ffffff',
  })
  if (!blob) throw new Error('No se pudo generar la imagen del ticket')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
