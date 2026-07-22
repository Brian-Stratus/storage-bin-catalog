import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getBin, photoUrl } from '../lib/bins'

export default function BinDetail() {
  const { id } = useParams()
  const [bin, setBin] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getBin(id)
      .then(setBin)
      .catch((err) => setError(err.message))
  }, [id])

  if (error) return <p className="error-message">Bin not found.</p>
  if (!bin) return <p className="status-message">Loading…</p>

  return (
    <div>
      <Link to="/" className="back-link">← All bins</Link>

      <h1>Bin {bin.number}</h1>
      {bin.location && <p className="bin-location">{bin.location}</p>}

      {bin.items?.length > 0 && (
        <div className="item-tags">
          {bin.items.map((item) => (
            <span className="item-tag" key={item}>{item}</span>
          ))}
        </div>
      )}

      {bin.notes && (
        <div style={{ marginTop: 16 }}>
          <h2>Notes</h2>
          <p>{bin.notes}</p>
        </div>
      )}

      {bin.photos?.length > 0 && (
        <div className="detail-photos">
          {bin.photos.map((path) => (
            <img key={path} src={photoUrl(path)} alt={`Bin ${bin.number}`} />
          ))}
        </div>
      )}
    </div>
  )
}
