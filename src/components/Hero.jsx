import { useEffect, useRef, useState } from 'react'
import { siteConfig } from '../data/content'
import { getAboutData } from '../services/siteData'
import ngoPhoto from '../assets/ngo-hero.jpg'

export default function Hero({ onDonateClick, onJoinClick }) {
  const sectionRef = useRef(null)
  const contentRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const [siteData, setSiteData] = useState(null)

  useEffect(() => {
    getAboutData().then(setSiteData)
  }, [])

  useEffect(() => {
    if (!contentRef.current) return
    contentRef.current.style.opacity = '0'
    contentRef.current.style.transform = 'translateY(24px)'
    setTimeout(() => {
      if (!contentRef.current) return
      contentRef.current.style.transition = 'opacity 1s ease, transform 1s ease'
      contentRef.current.style.opacity = '1'
      contentRef.current.style.transform = 'translateY(0)'
    }, 200)
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const section = sectionRef.current
      if (!section) return
      const sectionHeight = section.offsetHeight - window.innerHeight
      const scrolled = -section.getBoundingClientRect().top
      const p = Math.max(0, Math.min(1, scrolled / sectionHeight))
      setProgress(p)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const ease = (t) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
  const p = ease(progress)

  const textX = p * -26
  const textScale = 1 - p * 0.03
  const imgOpacity = Math.max(0, (p - 0.2) / 0.8)
  const imgX = (1 - Math.max(0, (p - 0.1) / 0.9)) * 90
  const statsFade = Math.max(0, 1 - p * 3)
  const hintFade = Math.max(0, 1 - p * 5)

  const stats = siteData?.stats || []
  const founded = siteData?.founded || '2018'

  return (
    <>
      <section ref={sectionRef} id="home" style={{ height: '220vh', position: 'relative' }}>
        <div style={{
          position: 'sticky', top: 0, height: '100vh',
          display: 'flex', alignItems: 'center',
          overflow: 'hidden', zIndex: 1,
        }}>
          {/* Progress bar */}
          <div style={{
            position: 'absolute', top: 0, left: 0, height: '2px', zIndex: 10,
            width: `${progress * 100}%`,
            background: 'linear-gradient(90deg, var(--accent), var(--accent-light))',
            boxShadow: '0 0 8px rgba(200,164,90,0.5)',
            transition: 'width 0.05s linear',
          }} />

          <div className="container" style={{ width: '100%', paddingTop: '80px' }}>
            <div ref={contentRef} style={{ position: 'relative' }}>

              {/* ── MAIN ROW ── */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                minHeight: '58vh',
              }}>
                {/* TEXT */}
                <div style={{
                  position: 'absolute',
                  left: '50%',
                  transform: `translateX(calc(-50% + ${textX}vw)) scale(${textScale})`,
                  transition: 'transform 0.05s linear',
                  width: 'clamp(320px, 50vw, 600px)',
                  zIndex: 2,
                }}>
                  <span className="section-label">Est. {founded}</span>
                  <h1 style={{
                    fontFamily: 'Cormorant Garamond', fontWeight: 400,
                    fontSize: 'clamp(2.8rem, 6vw, 5rem)',
                    lineHeight: 1.08, letterSpacing: '-0.02em',
                    color: 'var(--text-primary)', marginTop: '14px', marginBottom: '0',
                    display: 'flex',
                    flexDirection: p > 0.15 ? 'column' : 'row',
                    alignItems: p > 0.15 ? 'flex-start' : 'baseline',
                    gap: p > 0.15 ? '2px' : '14px',
                    transition: 'gap 0.3s ease', whiteSpace: 'nowrap',
                  }}>
                    <span>{siteConfig.name.split(' ')[0]}</span>
                    <em style={{
                      fontStyle: 'italic', color: 'var(--accent)',
                      fontSize: p > 0.15 ? `clamp(2rem, ${5.5 - p * 1.2}vw, ${4.5 - p * 0.8}rem)` : 'clamp(2.8rem, 6vw, 5rem)',
                      transform: `translateY(${p > 0.15 ? (p - 0.15) * 8 : 0}px)`,
                      transition: 'font-size 0.3s ease, transform 0.3s ease',
                    }}>
                      {siteConfig.name.split(' ').slice(1).join(' ')}
                    </em>
                  </h1>
                  <p style={{ fontSize: 'clamp(0.92rem, 1.4vw, 1.05rem)', color: 'var(--text-secondary)', maxWidth: 460, lineHeight: 1.85, marginTop: '16px' }}>
                    {siteConfig.description}
                  </p>
                  <div style={{ width: 52, height: 1, background: 'linear-gradient(90deg, var(--accent), transparent)', margin: '18px 0 26px' }} />
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button className="btn btn-primary" onClick={onDonateClick}><span>❤</span> Donate Now</button>
                    <a href="#about" className="btn btn-secondary">Our Story →</a>
                    <button className="btn btn-accent" onClick={onJoinClick}>Volunteer</button>
                  </div>
                </div>

                {/* ── IMAGE — bigger size ── */}
                <div style={{
                  position: 'absolute',
                  right: '0%',
                  opacity: imgOpacity,
                  transform: `translateX(${imgX}px)`,
                  transition: 'transform 0.05s linear, opacity 0.05s linear',
                  zIndex: 1,
                  width: 'clamp(320px, 44vw, 560px)',  // ← bigger
                }}>
                  {/* Glow ring */}
                  <div style={{
                    position: 'absolute', inset: -2, borderRadius: 26,
                    boxShadow: '0 0 0 1.5px rgba(200,164,90,0.35), 0 0 30px rgba(200,164,90,0.18), 0 0 80px rgba(200,164,90,0.08)',
                    zIndex: 3, pointerEvents: 'none',
                  }} />
                  <div style={{ borderRadius: 22, overflow: 'hidden', position: 'relative', background: '#07090f', boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}>
                    <img src={ngoPhoto} alt="Sahasrajit Foundation" style={{ width: '100%', height: 'auto', display: 'block', filter: 'brightness(0.9) contrast(1.05) saturate(1.05)' }} />
                    {/* 4-side soft fades */}
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '18%', background: 'linear-gradient(to bottom, rgba(7,9,15,0.55), transparent)', pointerEvents: 'none', zIndex: 2 }} />
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '28%', background: 'linear-gradient(to top, rgba(7,9,15,0.75), transparent)', pointerEvents: 'none', zIndex: 2 }} />
                    <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '16%', background: 'linear-gradient(to right, rgba(7,9,15,0.5), transparent)', pointerEvents: 'none', zIndex: 2 }} />
                    <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '16%', background: 'linear-gradient(to left, rgba(7,9,15,0.5), transparent)', pointerEvents: 'none', zIndex: 2 }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(200,164,90,0.06) 0%, transparent 55%)', pointerEvents: 'none', zIndex: 2 }} />
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 3, padding: '14px 18px' }}>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: 'rgba(240,236,228,0.7)', fontStyle: 'italic', letterSpacing: '0.03em' }}>
                        "Reaching those who need it most"
                      </p>
                    </div>
                  </div>
                  {/* Corner accents */}
                  {[
                    { top: -6, left: -6, borderTop: '2px solid rgba(200,164,90,0.55)', borderLeft: '2px solid rgba(200,164,90,0.55)', borderBottom: 'none', borderRight: 'none' },
                    { top: -6, right: -6, borderTop: '2px solid rgba(200,164,90,0.55)', borderRight: '2px solid rgba(200,164,90,0.55)', borderBottom: 'none', borderLeft: 'none' },
                    { bottom: -6, left: -6, borderBottom: '2px solid rgba(200,164,90,0.55)', borderLeft: '2px solid rgba(200,164,90,0.55)', borderTop: 'none', borderRight: 'none' },
                    { bottom: -6, right: -6, borderBottom: '2px solid rgba(200,164,90,0.55)', borderRight: '2px solid rgba(200,164,90,0.55)', borderTop: 'none', borderLeft: 'none' },
                  ].map((s, i) => (
                    <div key={i} style={{ position: 'absolute', ...s, width: 18, height: 18, zIndex: 4 }} />
                  ))}
                </div>
              </div>

              {/* ── STATS — centered ── */}
              {stats.length > 0 && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',          // ← always center
                  marginTop: 36,
                  opacity: statsFade,
                  pointerEvents: statsFade < 0.1 ? 'none' : 'auto',
                  transition: 'opacity 0.05s linear',
                }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${stats.length}, 1fr)`,
                    gap: 1,
                    background: 'var(--glass-border)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    width: 'min(760px, 90vw)',         // ← fixed centered width
                  }}>
                    {stats.map((s, i) => (
                      <div key={i} style={{
                        background: 'var(--glass-bg)',
                        backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
                        padding: '22px 16px', textAlign: 'center',
                        borderRight: i < stats.length - 1 ? '1px solid var(--glass-border)' : 'none',
                      }}>
                        <div style={{ fontFamily: 'Cormorant Garamond', fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', fontWeight: 600, color: 'var(--accent)', lineHeight: 1 }}>
                          {s.value}
                        </div>
                        <div style={{ fontSize: '0.7rem', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: 6 }}>
                          {s.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── SCROLL HINT — below stats, centered ── */}
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                marginTop: 24,                        // ← below stats
                opacity: hintFade,
                transition: 'opacity 0.2s',
                pointerEvents: 'none',
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.7rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                    Scroll to explore
                  </span>
                  <div style={{
                    width: 1, height: 30,
                    background: 'linear-gradient(to bottom, var(--accent), transparent)',
                    animation: 'float 1.8s ease-in-out infinite',
                  }} />
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 768px) {
          #home .container h1 { white-space: normal !important; font-size: 2.4rem !important; }
        }
        @media (max-width: 600px) {
          #home .container > div > div:nth-child(2) > div { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </>
  )
}