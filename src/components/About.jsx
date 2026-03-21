import { useEffect, useRef } from 'react'
import { aboutData } from '../data/content'

function useReveal(ref) {
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) }
    }, { threshold: 0.12 })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
}

export default function About() {
  const headRef = useRef(null)
  const cardsRef = useRef(null)
  useReveal(headRef)
  useReveal(cardsRef)

  return (
    <section id="about" className="section" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container">
        <div ref={headRef} className="reveal" style={{ marginBottom: 64 }}>
          <span className="section-label">Who We Are</span>
          <h2 className="section-title">About Sahasrajit<br /><em style={{ fontStyle:'italic', color:'var(--accent)' }}>Foundation</em></h2>
          <p className="section-subtitle">{aboutData.purpose}</p>
        </div>

        <div ref={cardsRef} className="reveal" style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24
        }}>
          <div className="glass" style={{ padding: 36 }}>
            <div style={{ marginBottom: 20 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10, background: 'var(--accent-dim)',
                border: '1px solid rgba(200,164,90,0.2)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '1.2rem', marginBottom: 16
              }}>📖</div>
              <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: 12 }}>
                Our Story
              </h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.85, fontSize: '0.95rem' }}>
              {aboutData.story}
            </p>
            <div style={{
              marginTop: 24, padding: '14px 20px',
              background: 'rgba(200,164,90,0.06)', borderRadius: 10,
              border: '1px solid rgba(200,164,90,0.15)', display: 'flex', gap: 16
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.6rem', color: 'var(--accent)', fontWeight: 600 }}>{aboutData.founded}</div>
                <div style={{ fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: 4 }}>Year Founded</div>
              </div>
              <div style={{ width: 1, background: 'var(--glass-border)' }} />
              <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: 0 }}>
                  "From one school bag to thousands of lives — the journey continues."
                </p>
              </div>
            </div>
          </div>

          <div className="glass" style={{ padding: 36 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10, background: 'var(--accent-dim)',
              border: '1px solid rgba(200,164,90,0.2)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '1.2rem', marginBottom: 16
            }}>🌟</div>
            <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: 12 }}>
              Our Vision
            </h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.85, fontSize: '0.95rem', fontStyle: 'italic' }}>
              "{aboutData.vision}"
            </p>
            <div style={{ marginTop: 28, width: 60, height: 2, background: 'linear-gradient(90deg, var(--accent), transparent)' }} />
          </div>
        </div>

        <div className="glass" style={{ padding: 36 }}>
          <div style={{ marginBottom: 24 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10, background: 'var(--accent-dim)',
              border: '1px solid rgba(200,164,90,0.2)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '1.2rem', marginBottom: 16
            }}>🎯</div>
            <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.5rem', color: 'var(--text-primary)' }}>
              Our Mission
            </h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            {aboutData.mission.map((m, i) => (
              <div key={i} style={{
                display: 'flex', gap: 14, padding: '16px 20px',
                background: 'rgba(255,255,255,0.02)', borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.05)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(200,164,90,0.05)'; e.currentTarget.style.borderColor = 'rgba(200,164,90,0.2)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)' }}>
                <span style={{
                  width: 28, height: 28, borderRadius: '50%', background: 'var(--accent-dim)',
                  border: '1px solid rgba(200,164,90,0.25)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 600,
                  flexShrink: 0, marginTop: 2
                }}>{String(i+1).padStart(2,'0')}</span>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.7, margin: 0 }}>{m}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          #about .container > div:nth-child(2) { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  )
}