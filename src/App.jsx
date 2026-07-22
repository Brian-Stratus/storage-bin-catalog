import { Routes, Route, Link } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import BinDetail from './pages/BinDetail.jsx'

export default function App() {
  return (
    <>
      <header className="app-header">
        <Link to="/" className="app-title">📦 Storage Bin Catalog</Link>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/bin/:id" element={<BinDetail />} />
        </Routes>
      </main>
    </>
  )
}
