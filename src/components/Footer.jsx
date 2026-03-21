import { siteConfig } from '../data/content'

export default function Footer() {
  const year = new Date().getFullYear()
  const links = [
    { label: 'About', href: '#about' },
    { label: 'Work', href: '#work' },
    { label: 'Events', href: '#events' },
    { label: 'Team', href: '#team' },
    { label: 'Donate', href: '#donate' },
    { label: 'Contact', href: '#contact' },
  ]

  return (
    <footer style={{
      position: 'relative', zIndex: 1,
      borderTop: '1px solid var(--glass-border)',
      background: 'rgba(7,9,15,0.7)',
      backdropFilter: 'blur(12px)',
      padding: '48px 0 28px'
    }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 40, marginBottom: 40 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', border: '1.5px solid rgba(200,164,90,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(200,164,90,0.08)' }}>
                <span style={{ fontFamily: 'Cormorant Garamond', color: 'var(--accent)', fontWeight: 600 }}>S</span>
              </div>
              <span style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                Sahasrajit Foundation
              </span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.8, maxWidth: 360 }}>
              {siteConfig.description}
            </p>
            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: '0.78rem', padding: '7px 16px' }}>Facebook</a>
              <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: '0.78rem', padding: '7px 16px' }}>Instagram</a>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 16 }}>
              Quick Links
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {links.map(l => (
                <a key={l.label} href={l.href} style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', padding: '5px 0', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = 'var(--accent)'}
                onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}
                >{l.label}</a>
              ))}
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>
            © {year} Sahasrajit Foundation. All rights reserved.
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>
            Registered NGO · Transparent · Community-Led
          </p>
        </div>
      </div>

      <style>{`
        @media (max-width: 600px) {
          footer .container > div:first-child { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </footer>
  )
}