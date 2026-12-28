import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useCloseOnLocationChange } from '../hooks'
import { SITE_TITLE } from '../lib/paths'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/encyclopedia', label: 'Encyclopedia' },
  { to: '/yesterday-book', label: 'Yesterday Book' },
  { to: '/codex', label: 'Family Codex' },
  { to: '/directory', label: 'Link Directory' },
]

export function Layout() {
  const [open, setOpen] = useState(false)
  useCloseOnLocationChange(() => setOpen(false))

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <NavLink to="/" className="brand" onClick={() => setOpen(false)}>
            <span className="brand-kicker">Family archive</span>
            <strong>{SITE_TITLE}</strong>
          </NavLink>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((value) => !value)}
          >
            Menu
          </button>
          <nav id="site-nav" className={open ? 'site-nav open' : 'site-nav'}>
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <p>
          {SITE_TITLE}. Created by Kayla Dammerich for Alyssa, Raven, Audicy, and Pearl.
        </p>
        <p>Living family members appear by name. Their birth dates and private details are not published.</p>
      </footer>
    </div>
  )
}
