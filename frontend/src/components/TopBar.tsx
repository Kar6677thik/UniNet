import { Bell, LogOut, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function TopBar() {
  const { user, logout } = useAuth()

  return (
    <header className="topbar">
      <div className="topbar-search">
        <Search size={18} />
        <input placeholder="Search UniNet" />
      </div>

      <div className="topbar-actions">
        <button className="topbar-icon" type="button">
          <Bell size={18} />
        </button>
        <div className="topbar-user">
          <div className="avatar">
            {user?.displayName?.charAt(0).toUpperCase() ?? 'U'}
          </div>
          <div>
            <div className="topbar-username">{user?.displayName ?? 'Student'}</div>
            <div className="topbar-subtext">@iare.ac.in</div>
          </div>
        </div>
        <button className="topbar-logout" type="button" onClick={logout}>
          <LogOut size={16} />
          <span>Sign out</span>
        </button>
      </div>
    </header>
  )
}
