import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <header className="navbar">
      <div className="navbar-brand">Segwitz KB System</div>
      <nav className="navbar-links" aria-label="Main">
        <span>{user?.email || 'Signed in user'}</span>
        <button type="button" className="nav-button" onClick={handleSignOut}>
          Sign out
        </button>
      </nav>
    </header>
  )
}

export default Navbar
