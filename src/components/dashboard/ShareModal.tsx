import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import type { ShoppingList } from '../../lib/types'
import { serializeList } from '../../lib/share'
import { Modal } from '../ui/Modal'

interface ShareModalProps {
  open: boolean
  list: ShoppingList | null
  onClose: () => void
}

export function ShareModal({ open, list, onClose }: ShareModalProps) {
  const [qrValue, setQrValue] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open || !list) return
    let cancelled = false
    setQrValue('')
    setError('')
    setLoading(true)
    serializeList(list)
      .then((value) => {
        if (!cancelled) setQrValue(value)
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'NO SE PUDO GENERAR EL CÓDIGO QR')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, list])

  return (
    <Modal open={open} title="COMPARTIR LISTA" onClose={onClose} labelledBy="share-list-title">
      <div className="flex flex-col items-center text-center">
        <p className="max-w-full truncate text-sm font-semibold text-slate-800">{list?.name}</p>
        <p className="mt-0.5 text-xs text-slate-500">
          {list?.items.length} {list && list.items.length === 1 ? 'ARTÍCULO' : 'ARTÍCULOS'}
        </p>
        <div className="my-4 rounded-xl border border-slate-200 bg-white p-4">
          {loading ? (
            <div className="flex h-60 w-60 items-center justify-center">
              <span className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />
            </div>
          ) : error ? (
            <div className="flex h-60 w-60 items-center justify-center">
              <p className="max-w-[200px] text-sm text-red-600">{error}</p>
            </div>
          ) : (
            <QRCodeSVG value={qrValue} size={240} level="M" bgColor="#ffffff" fgColor="#000000" />
          )}
        </div>
        <p className="max-w-xs text-xs text-slate-500">
          ESCANEA ESTE CÓDIGO CON EL BOTÓN <span className="font-semibold">ESCANEAR</span> DE OTRO
          DISPOSITIVO PARA AGREGAR ESTA LISTA.
        </p>
      </div>
    </Modal>
  )
}
