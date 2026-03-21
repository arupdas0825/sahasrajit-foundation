import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import logoImg from '../assets/logo.png'

export default function Navbar({ onJoinClick }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleAnchor = (e, href) => {
    e.preventDefault()
    setMenuOpen(false)
    if (isHome) {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/' + href)
    }
  }

  const navLinks = [
    { label: 'About',   type: 'anchor', href: '#about' },
    { label: 'Work',    type: 'anchor', href: '#work' },
    { label: 'Events',  type: 'page',   href: '/events' },
    { label: 'Gallery', type: 'anchor', href: '#gallery' },
    { label: 'Team',    type: 'page',   href: '/team' },
    { label: 'Donate',  type: 'anchor', href: '#donate' },
    { label: 'Contact', type: 'anchor', href: '#contact' },
  ]

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 900,
      transition: 'all 0.4s ease',
      padding: scrolled ? '10px 0' : '16px 0',
      background: scrolled ? 'rgba(7,9,15,0.88)' : 'transparent',
      backdropFilter: scrolled ? 'blur(24px)' : 'none',
      WebkitBackdropFilter: scrolled ? 'blur(24px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(255,255,255,0.07)' : '1px solid transparent',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

        {/* ── LOGO ── */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}
        >
          <div style={{
            width: 30, height: 46, borderRadius: '5px', overflow: 'hidden', flexShrink: 0,
            border: '1.5px solid rgba(200,164,90,0.4)',
            boxShadow: '0 2px 12px rgba(200,164,90,0.15)',
            transition: 'border-color 0.3s, box-shadow 0.3s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = 'rgba(200,164,90,0.85)'
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(200,164,90,0.35)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = 'rgba(200,164,90,0.4)'
            e.currentTarget.style.boxShadow = '0 2px 12px rgba(200,164,90,0.15)'
          }}>
            <img
              src={logoImg}
              alt="Sahasrajit Foundation"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', display: 'block' }}
            />
          </div>
          <span style={{
            fontFamily: 'Cormorant Garamond', fontSize: '1.15rem',
            color: 'var(--text-primary)', fontWeight: 500, letterSpacing: '0.02em',
          }}>
            Sahasrajit Foundation
          </span>
        </Link>

        {/* ── DESKTOP LINKS ── */}
        <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
          {navLinks.map(l => (
            l.type === 'page' ? (
              <Link key={l.label} to={l.href} style={{
                fontFamily: 'Jost', fontSize: '0.875rem', fontWeight: 400,
                letterSpacing: '0.04em', color: 'var(--text-secondary)',
                transition: 'color 0.2s', textDecoration: 'none',
              }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                {l.label}
              </Link>
            ) : (
              <a key={l.label} href={l.href} onClick={e => handleAnchor(e, l.href)} style={{
                fontFamily: 'Jost', fontSize: '0.875rem', fontWeight: 400,
                letterSpacing: '0.04em', color: 'var(--text-secondary)',
                transition: 'color 0.2s', textDecoration: 'none', cursor: 'pointer',
              }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                {l.label}
              </a>
            )
          ))}
        </div>

        {/* ── RIGHT SIDE — Admin + Join ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>

          {/* Admin Panel button */}
          <Link
            to="/admin"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              padding: '9px 18px', borderRadius: 100,
              fontFamily: 'Jost', fontSize: '0.8rem', fontWeight: 500,
              letterSpacing: '0.04em', textDecoration: 'none',
              color: 'rgba(200,164,90,0.8)',
              border: '1px solid rgba(200,164,90,0.25)',
              background: 'rgba(200,164,90,0.07)',
              transition: 'all 0.25s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(200,164,90,0.14)'
              e.currentTarget.style.borderColor = 'rgba(200,164,90,0.5)'
              e.currentTarget.style.color = 'var(--accent)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(200,164,90,0.07)'
              e.currentTarget.style.borderColor = 'rgba(200,164,90,0.25)'
              e.currentTarget.style.color = 'rgba(200,164,90,0.8)'
            }}
          >
            <span style={{ fontSize: '0.85rem' }}>⚙</span> Admin
          </Link>

          {/* Join With Us button */}
          <button
            className="btn btn-primary"
            onClick={onJoinClick}
            style={{ fontSize: '0.82rem', padding: '10px 22px' }}
          >
            Join With Us
          </button>

          {/* Hamburger — mobile only */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="hamburger"
            style={{
              display: 'none', background: 'none', border: 'none',
              cursor: 'pointer', color: 'var(--text-primary)',
              fontSize: '1.4rem', padding: '4px',
            }}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* ── MOBILE MENU ── */}
      {menuOpen && (
        <div style={{
          background: 'rgba(7,9,15,0.97)', backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)', padding: '16px 32px 24px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}>
          {navLinks.map(l => (
            l.type === 'page' ? (
              <Link key={l.label} to={l.href} onClick={() => setMenuOpen(false)} style={{
                display: 'block', padding: '13px 0', color: 'var(--text-secondary)',
                fontFamily: 'Jost', fontSize: '0.95rem',
                borderBottom: '1px solid rgba(255,255,255,0.04)', textDecoration: 'none',
              }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                {l.label}
              </Link>
            ) : (
              <a key={l.label} href={l.href} onClick={e => handleAnchor(e, l.href)} style={{
                display: 'block', padding: '13px 0', color: 'var(--text-secondary)',
                fontFamily: 'Jost', fontSize: '0.95rem',
                borderBottom: '1px solid rgba(255,255,255,0.04)', cursor: 'pointer',
              }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                {l.label}
              </a>
            )
          ))}

          {/* Mobile Admin link */}
          <Link to="/admin" onClick={() => setMenuOpen(false)} style={{
            display: 'block', padding: '13px 0',
            color: 'var(--accent)', fontFamily: 'Jost', fontSize: '0.95rem',
            borderBottom: '1px solid rgba(255,255,255,0.04)', textDecoration: 'none',
          }}>
            ⚙ Admin Panel
          </Link>

          <button className="btn btn-primary" onClick={() => { setMenuOpen(false); onJoinClick() }}
            style={{ marginTop: 20, width: '100%', justifyContent: 'center' }}>
            Join With Us
          </button>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .hamburger { display: block !important; }
        }
      `}</style>
    </nav>
  )
}