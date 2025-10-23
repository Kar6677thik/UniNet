import { NavLink } from 'react-router-dom'
import { CalendarDays, GraduationCap, LayoutDashboard, MessagesSquare, Users } from 'lucide-react'

const links = [
  { to: '/', label: 'Feed', icon: LayoutDashboard },
  { to: '/communities/innovation-lab', label: 'Clubs', icon: GraduationCap },
  { to: '/communities/innovation-lab/servers/general', label: 'Servers', icon: MessagesSquare },
  { to: '/profile', label: 'Profile', icon: Users },
]

const featuredServers = [
  { id: 'general', name: 'General Chat' },
  { id: 'placements', name: 'Placements Hub' },
  { id: 'coding', name: 'Coding Arena' },
]

const upcomingEvents = [
  { id: 1, title: 'AI Symposium', date: 'Oct 24', time: '5:00 PM' },
  { id: 2, title: 'Hackathon Briefing', date: 'Oct 28', time: '11:30 AM' },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-accent">Uni</span>Net
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => {
          const Icon = link.icon
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              end={link.to === '/'}
            >
              <Icon size={18} />
              <span>{link.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Servers</div>
        <div className="sidebar-list">
          {featuredServers.map((server) => (
            <NavLink
              key={server.id}
              to={`/communities/innovation-lab/servers/${server.id}`}
              className={({ isActive }) => `sidebar-pill${isActive ? ' active' : ''}`}
            >
              #{server.name}
            </NavLink>
          ))}
        </div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Upcoming</div>
        <div className="sidebar-list">
          {upcomingEvents.map((event) => (
            <div key={event.id} className="sidebar-event">
              <CalendarDays size={16} />
              <div>
                <div className="sidebar-event-title">{event.title}</div>
                <div className="sidebar-event-meta">{event.date} · {event.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
