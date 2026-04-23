import { NavLink } from 'react-router-dom'

function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Sidebar">
      <ul>
        <li>
          <NavLink to="/dashboard">Dashboard</NavLink>
        </li>
        <li>
          <NavLink to="/documents">Documents</NavLink>
        </li>
        <li>
          <NavLink to="/upload">Upload</NavLink>
        </li>
      </ul>
    </aside>
  )
}

export default Sidebar
