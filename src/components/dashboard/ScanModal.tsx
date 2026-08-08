import { useEffect, useRef, useState } from 'react'
import { BrowserQRCodeReader, type IScannerControls } from '@zxing/browser'
import type { PortableList } from '../../lib/types'
import { deserializeShare } from '../../lib/share'
import { Modal } from '../ui/Modal'

interface ScanModalProps {
  open: boolean
  onClose: () => void
  onImport: (portable: PortableList) => void
}

export function ScanModal({ open, onClose, onImport }: ScanModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const processingRef = useRef(false)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState('PREPARANDO CÁMARA…')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!open) return
    let cancelled = false
    const video = videoRef.current
    let controls: IScannerControls | null = null

    const stop = () => {
      controls?.stop()
      controls = null
      if (video) {
        const stream = video.srcObject as MediaStream | null
        if (stream) stream.getTracks().forEach((track) => track.stop())
        video.srcObject = null
      }
    }

    const codeReader = new BrowserQRCodeReader()
    void (async () => {
      try {
        controls = await codeReader.decodeFromConstraints(
          { video: { facingMode: 'environment' } },
          video ?? undefined,
          (result) => {
            if (!result || processingRef.current) return
            processingRef.current = true
            void deserializeShare(result.getText())
              .then((portable) => {
                if (cancelled) return
                stop()
                onImport(portable)
                onClose()
              })
              .catch(() => {
                processingRef.current = false
                if (!cancelled) {
                  setStatus('QR NO VÁLIDO')
                  setFailed(true)
                }
              })
          },
        )
        if (cancelled) {
          controls.stop()
          return
        }
        if (!cancelled) setStatus('APUNTA EL CÓDIGO QR A LA CÁMARA')
      } catch {
        if (!cancelled) {
          setStatus('NO SE PUDO ACCEDER A LA CÁMARA')
          setFailed(true)
        }
      }
    })()

    return () => {
      cancelled = true
      stop()
    }
  }, [open, attempt, onClose, onImport])

  return (
    <Modal open={open} title="ESCANEAR CÓDIGO QR" onClose={onClose} labelledBy="scan-qr-title">
      <div className="flex flex-col items-center">
        <div className="relative overflow-hidden rounded-xl bg-slate-900">
          <video ref={videoRef} muted playsInline className="h-72 w-72 object-cover" />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-44 w-44 rounded-lg border-2 border-emerald-400" />
          </div>
        </div>
        <p className={`mt-3 text-center text-sm font-medium ${failed ? 'text-red-600' : 'text-slate-600'}`}>
          {status}
        </p>
        {failed && (
          <button
            type="button"
            className="btn-primary mt-3"
            onClick={() => setAttempt((value) => value + 1)}
          >
            REINTENTAR
          </button>
        )}
        <p className="mt-3 text-center text-xs text-slate-500">
          ESCANEA EL CÓDIGO QR QUE MUESTRA OTRO DISPOSITIVO AL COMPARTIR UNA LISTA.
        </p>
      </div>
    </Modal>
  )
}
