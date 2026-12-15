import React, { useEffect, useRef, useState } from 'react'
import { serviceItemPath, servicePath, services } from './services'

export default function Navigation({ path }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const header = useRef(null)
  const servicesButton = useRef(null)
  const menuButton = useRef(null)
  const panel = useRef(null)
  const openedByHover = useRef(false)

  function closeMenus() {
    openedByHover.current = false
    setServicesOpen(false)
    setMenuOpen(false)
  }

  useEffect(() => {
    function closeOutside(event) {
      if (!header.current.contains(event.target)) closeMenus()
    }

    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])

  useEffect(closeMenus, [path])

  function handleEscape(event) {
    if (event.key !== 'Escape') return
    if (servicesOpen) {
      setServicesOpen(false)
      servicesButton.current.focus()
    } else if (menuOpen) {
      setMenuOpen(false)
      menuButton.current.focus()
    }
  }

  function navLink(destination, label, className) {
    return <a href={`#${destination}`} className={className}
      aria-current={path === destination ? 'page' : undefined} onClick={closeMenus}>{label}</a>
  }

  return (
    <header className="site-header" ref={header} onKeyDown={handleEscape}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenus()
      }}>
      <div className="header-inner">
        {navLink('/', 'Noor-e-Naqsh', 'wordmark')}
        <button className="mobile-menu-button" type="button" ref={menuButton}
          aria-expanded={menuOpen} aria-controls="primary-nav"
          onClick={() => { setMenuOpen(!menuOpen); setServicesOpen(false) }}>
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        <nav className={`primary-nav${menuOpen ? ' is-open' : ''}`} id="primary-nav" aria-label="Main navigation">
          {navLink('/', 'Home')}
          <div className="service-navigation"
            onPointerEnter={event => {
              if (event.pointerType === 'mouse' && !menuOpen && !servicesOpen) {
                openedByHover.current = true
                setServicesOpen(true)
              }
            }}
            onPointerLeave={event => {
              if (event.pointerType === 'mouse' && !menuOpen && !panel.current.contains(document.activeElement)) {
                setServicesOpen(false)
              }
            }}
            onBlur={event => {
              if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setServicesOpen(false)
            }}>
            <button className="services-toggle" type="button" ref={servicesButton}
              aria-expanded={servicesOpen} aria-controls="services-panel"
              data-current={path.startsWith('/services') || undefined}
              onClick={() => {
                setServicesOpen(!servicesOpen || openedByHover.current)
                openedByHover.current = false
              }}>
              Services <span className="nav-chevron" aria-hidden="true" />
            </button>
            <div className="services-panel" id="services-panel" ref={panel} hidden={!servicesOpen}>
              <div className="services-grid">
                {services.map(service => (
                  <section key={service.id}>
                    <h2>{navLink(servicePath(service), service.title)}</h2>
                    <ul>
                      {service.items.map(([name]) => (
                        <li key={name}>{navLink(serviceItemPath(service, name), name)}</li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
              <div className="services-footer">
                <p>Creative marketing. Intelligent technology.</p>
                {navLink('/services', 'View all services →')}
              </div>
            </div>
          </div>
          {navLink('/our-work', 'Our Work')}
          {navLink('/about', 'About Us')}
          {navLink('/contact', 'Contact')}
          {navLink('/quote', 'Get a Quote', 'quote-link')}
        </nav>
      </div>
    </header>
  )
}
