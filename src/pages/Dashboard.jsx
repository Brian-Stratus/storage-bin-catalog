import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listBins, deleteBin } from '../lib/bins'
import BinFormModal from '../components/BinFormModal.jsx'
import QrCodeModal from '../components/QrCodeModal.jsx'

export default function Dashboard() {
  const [bins, setBins] = useState(null)
  const [error, setError] = useState('')
  const [editingBin, setEditingBin] = useState(undefined) // undefined = closed, null = new, object = edit
  const [qrBin, setQrBin] = useState(null)

  async function refresh() {
    try {
      setBins(await listBins())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  async function handleDelete(bin) {
    if (!confirm(`Delete bin ${bin.number}? This removes its photos too.`)) return
    try {
      await deleteBin(bin)
      refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  function handleSaved() {
    refresh()
  }

  if (error) return <p className="error-message">{error}</p>
  if (!bins) return <p className="status-message">Loading bins…</p>

  return (
    <div>
      <div className="top-actions">
        <h1>Your Bins</h1>
        <button className="btn btn-primary" onClick={() => setEditingBin(null)}>
          + Add Bin
        </button>
      </div>

      {bins.length === 0 ? (
        <p className="empty-state">No bins yet. Add your first one above.</p>
      ) : (
        <div className="bin-list">
          {bins.map((bin) => (
            <div className="bin-card" key={bin.id}>
              <div className="bin-card-top">
                <span className="bin-number">Bin {bin.number}</span>
                {bin.location && <span className="bin-location">{bin.location}</span>}
              </div>
              {bin.items?.length > 0 && (
                <p className="bin-items">{bin.items.join(', ')}</p>
              )}
              <div className="bin-card-actions">
                <Link to={`/bin/${bin.id}`} className="btn btn-small">View</Link>
                <button className="btn btn-small" onClick={() => setEditingBin(bin)}>Edit</button>
                <button className="btn btn-small" onClick={() => setQrBin(bin)}>QR Code</button>
                <button className="btn btn-small btn-danger" onClick={() => handleDelete(bin)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingBin !== undefined && (
        <BinFormModal
          bin={editingBin}
          onClose={() => setEditingBin(undefined)}
          onSaved={handleSaved}
        />
      )}

      {qrBin && <QrCodeModal bin={qrBin} onClose={() => setQrBin(null)} />}
    </div>
  )
}
