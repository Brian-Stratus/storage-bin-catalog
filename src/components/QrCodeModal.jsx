import { useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'

export default function QrCodeModal({ bin, onClose }) {
  const canvasWrapRef = useRef(null)
  const binUrl = `${window.location.origin}/bin/${bin.id}`

  function handleDownload() {
    const canvas = canvasWrapRef.current.querySelector('canvas')
    const link = document.createElement('a')
    link.download = `bin-${bin.number}-qr.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>QR Code — Bin {bin.number}</h2>
          <button className="btn btn-icon" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="qr-canvas-wrap" ref={canvasWrapRef}>
          <QRCodeCanvas value={binUrl} size={220} level="M" includeMargin />
        </div>

        <p style={{ fontSize: 13, wordBreak: 'break-all', textAlign: 'center' }}>
          {binUrl}
        </p>

        <div className="form-actions">
          <button className="btn btn-primary btn-block" onClick={handleDownload}>
            Download PNG
          </button>
        </div>
        <p style={{ fontSize: 12, opacity: 0.7, marginTop: 8, textAlign: 'center' }}>
          Print this and stick it on the bin. Scanning it opens this bin's page directly.
        </p>
      </div>
    </div>
  )
}
