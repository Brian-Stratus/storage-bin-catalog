import { useState } from 'react'
import {
  createBin,
  updateBin,
  uploadBinPhoto,
  deleteBinPhoto,
  photoUrl,
} from '../lib/bins'

function parseItems(text) {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

export default function BinFormModal({ bin, onClose, onSaved }) {
  const [localBin, setLocalBin] = useState(bin)
  const [number, setNumber] = useState(bin?.number ?? '')
  const [location, setLocation] = useState(bin?.location ?? '')
  const [itemsText, setItemsText] = useState((bin?.items ?? []).join(', '))
  const [notes, setNotes] = useState(bin?.notes ?? '')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const isNew = !localBin?.id

  async function handleSaveDetails(e) {
    e.preventDefault()
    if (!number.trim()) {
      setError('Bin number is required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const fields = {
        number: number.trim(),
        location: location.trim(),
        items: parseItems(itemsText),
        notes: notes.trim(),
      }
      if (isNew) {
        const created = await createBin(fields)
        setLocalBin(created)
        onSaved(created)
      } else {
        const updated = await updateBin(localBin.id, fields)
        setLocalBin(updated)
        onSaved(updated)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handlePhotoUpload(e) {
    const files = Array.from(e.target.files || [])
    if (!files.length || !localBin?.id) return
    setUploading(true)
    setError('')
    try {
      const newPaths = []
      for (const file of files) {
        const path = await uploadBinPhoto(localBin.id, file)
        newPaths.push(path)
      }
      const updated = await updateBin(localBin.id, {
        photos: [...localBin.photos, ...newPaths],
      })
      setLocalBin(updated)
      onSaved(updated)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function handleRemovePhoto(path) {
    setError('')
    try {
      await deleteBinPhoto(path)
      const updated = await updateBin(localBin.id, {
        photos: localBin.photos.filter((p) => p !== path),
      })
      setLocalBin(updated)
      onSaved(updated)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isNew ? 'Add Bin' : `Edit Bin ${localBin.number}`}</h2>
          <button className="btn btn-icon" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={handleSaveDetails}>
          <div className="field">
            <label htmlFor="number">Bin number</label>
            <input
              id="number"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder="e.g. 12"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="location">Location</label>
            <input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Garage shelf, top row"
            />
          </div>

          <div className="field">
            <label htmlFor="items">Items</label>
            <textarea
              id="items"
              value={itemsText}
              onChange={(e) => setItemsText(e.target.value)}
              placeholder="Comma-separated, e.g. wrenches, drill bits, tape measure"
            />
            <small>Separate items with commas.</small>
          </div>

          <div className="field">
            <label htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes"
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
              {saving ? 'Saving…' : isNew ? 'Create bin' : 'Save details'}
            </button>
          </div>
        </form>

        <div className="field" style={{ marginTop: 20 }}>
          <label>Photos</label>
          {isNew ? (
            <small>Create the bin first, then add photos.</small>
          ) : (
            <>
              <div className="photo-grid">
                {localBin.photos.map((path) => (
                  <div className="photo-thumb" key={path}>
                    <img src={photoUrl(path)} alt="" />
                    <button
                      className="remove-photo"
                      onClick={() => handleRemovePhoto(path)}
                      aria-label="Remove photo"
                      type="button"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
              <label className="btn btn-small" style={{ marginTop: 10, cursor: 'pointer' }}>
                {uploading ? 'Uploading…' : '+ Add photos'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  disabled={uploading}
                  style={{ display: 'none' }}
                />
              </label>
            </>
          )}
        </div>

        <div className="form-actions">
          <button className="btn btn-block" onClick={onClose} type="button">
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
