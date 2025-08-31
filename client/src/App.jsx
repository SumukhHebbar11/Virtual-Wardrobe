import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { useState } from 'react'
import Login from './pages/Login'
import Register from './pages/Register'
import WardrobePage from './pages/WardrobePage'
import EditClothingPage from './pages/EditClothingPage'
import AddClothingPage from './pages/AddClothingPage'
import LaundryQueuePage from './pages/LaundryQueuePage'
import StatsPage from './pages/StatsPage'
import Settings from './pages/Settings'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import GlobalLoader from './components/GlobalLoader'

function App() {
  const { user, loading } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Don't show global loading spinner, let individual components handle their loading states
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
  <GlobalLoader />
      <Navbar onToggleSidebar={() => setSidebarOpen(prev => !prev)} />
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-1 p-6">
          <Routes>
            <Route path="/wardrobe" element={<WardrobePage />} />
            <Route path="/wardrobe/add" element={<AddClothingPage />} />
            <Route path="/wardrobe/edit/:id" element={<EditClothingPage />} />
            <Route path="/laundry" element={<LaundryQueuePage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/wardrobe" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default App
