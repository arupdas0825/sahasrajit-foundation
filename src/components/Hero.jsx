import { useEffect, useRef, useState } from 'react'
import { siteConfig, aboutData } from '../data/content'
import ngoPhoto from '../assets/ngo-hero.jpg'

export default function Hero({ onDonateClick, onJoinClick }) {
  const sectionRef = useRef(null)
  const [progress, setProgress] = useState(0)

  // Fade-in on load
  const contentRef = useRef(null)
  useEffect(() => {
    if (!contentRef.current) return
    contentRef.current.style.opacity = '0'
    contentRef.current.style.transform = 'translateY(24px)'
    setTimeout(() => {
      contentRef.current.style.transition = 'opacity 1s ease, transform 1s ease'
      contentRef.current.style.opacity = '1'
      contentRef.current.style.transform = 'translateY(0)'
    }, 200)
  }, [])

  // Scroll progress within this section
  useEffect(() => {
    const onScroll = () => {
      const section = sectionRef.current
      if (!section) return
      const rect = section.getBoundingClientRect()
      const sectionHeight = section.offsetHeight - window.innerHeight
      const scrolled = -rect.top
      const p = Math.max(0, Math.min(1, scrolled / sectionHeight))
      setProgress(p)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Smooth easing
  const ease = (t) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
  const p = ease(progress)

  // Text: center → left
  const textX = p * -26
  const textScale = 1 - p * 0.03

  // Image reveal: right → center
  const imgOpacity = Math.max(0, (p - 0.2) / 0.8)
  const imgX = (1 - Math.max(0, (p - 0.1) / 0.9)) * 90

  // Stats fade out
  const statsFade = Math.max(0, 1 - p * 3)

  // Scroll hint fade
  const hintFade = Math.max(0, 1 - p * 5)

  return (
    <>
      {/* Tall section for scroll space */}
      <section
        ref={sectionRef}
        id="home"
        style={{ height: '220vh', position: 'relative' }}
      >
        {/* Sticky inner */}
        <div style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          zIndex: 1,
        }}>
          {/* Progress bar */}
          <div style={{
            position: 'absolute', top: 0, left: 0, height: '2px', zIndex: 10,
            width: `${progress * 100}%`,
            background: 'linear-gradient(90deg, var(--accent), var(--accent-light))',
            boxShadow: '0 0 8px rgba(200,164,90,0.5)',
            transition: 'width 0.05s linear',
          }} />

          {/* Scroll hint */}
          <div style={{
            position: 'absolute', bottom: 32, left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
            opacity: hintFade, transition: 'opacity 0.2s',
            pointerEvents: 'none', zIndex: 10,
          }}>
            <span style={{
              fontSize: '0.7rem', letterSpacing: '0.16em',
              textTransform: 'uppercase', color: 'var(--text-muted)'
            }}>Scroll to explore</span>
            <div style={{
              width: 1, height: 36,
              background: 'linear-gradient(to bottom, var(--accent), transparent)',
              animation: 'float 1.8s ease-in-out infinite',
            }} />
          </div>

          <div className="container" style={{ width: '100%', paddingTop: '80px' }}>
            <div ref={contentRef} style={{ position: 'relative' }}>

              {/* ── MAIN ROW ── */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                minHeight: '55vh',
              }}>

                {/* TEXT */}
                <div style={{
                  position: 'absolute',
                  left: '50%',
                  transform: `translateX(calc(-50% + ${textX}vw)) scale(${textScale})`,
                  transition: 'transform 0.05s linear',
                  width: 'clamp(300px, 42vw, 560px)',
                  zIndex: 2,
                }}>
                  <span className="section-label">Est. {aboutData.founded}</span>

                   <h1 style={{
  fontFamily: 'Cormorant Garamond',
  fontWeight: 400,
  fontSize: 'clamp(2.8rem, 6vw, 5rem)',
  lineHeight: 1.08,
  letterSpacing: '-0.02em',
  color: 'var(--text-primary)',
  marginTop: '14px',
  marginBottom: '0',
  display: 'flex',
  flexDirection: p > 0.15 ? 'column' : 'row',
  alignItems: p > 0.15 ? 'flex-start' : 'baseline',
  gap: p > 0.15 ? '2px' : '12px',
  transition: 'gap 0.4s ease',
  whiteSpace: 'nowrap',
}}>
  <span style={{
    display: 'block',
    transform: `translateY(${p > 0.15 ? 0 : 0}px)`,
    transition: 'transform 0.4s ease',
  }}>
    {siteConfig.name.split(' ')[0]}
  </span>
  <em style={{
    fontStyle: 'italic',
    color: 'var(--accent)',
    display: 'block',
    fontSize: p > 0.15
      ? `clamp(2rem, ${6 - p * 1.5}vw, ${5 - p * 1}rem)`
      : 'clamp(2.8rem, 6vw, 5rem)',
    transform: `translateY(${p > 0.15 ? (p - 0.15) * 8 : 0}px)`,
    transition: 'font-size 0.3s ease, transform 0.3s ease',
    opacity: 1,
  }}>
    {siteConfig.name.split(' ').slice(1).join(' ')}
  </em>
</h1>

                  <p style={{
                    fontSize: 'clamp(0.92rem, 1.4vw, 1.05rem)',
                    color: 'var(--text-secondary)',
                    maxWidth: 460,
                    lineHeight: 1.85,
                    marginTop: '16px',
                  }}>
                    {siteConfig.description}
                  </p>

                  <div style={{
                    width: 52, height: 1,
                    background: 'linear-gradient(90deg, var(--accent), transparent)',
                    margin: '18px 0 26px',
                  }} />

                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button className="btn btn-primary" onClick={onDonateClick}>
                      <span>❤</span> Donate Now
                    </button>
                    <a href="#about" className="btn btn-secondary">Our Story →</a>
                    <button className="btn btn-accent" onClick={onJoinClick}>
                      Volunteer
                    </button>
                  </div>
                </div>

                {/* IMAGE */}
                <div style={{
                  position: 'absolute',
                  right: '-2%',
                  width: 'clamp(400px, 52vw, 780px)',
                  opacity: imgOpacity,
                  transform: `translateX(${imgX}px)`,
                  transition: 'transform 0.05s linear, opacity 0.05s linear',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  boxShadow: '0 24px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(200,164,90,0.12)',
                  zIndex: 1,
                }}>
                  <div style={{
                    position: 'absolute', inset: 0, zIndex: 2,
                    background: 'linear-gradient(135deg, rgba(200,164,90,0.07) 0%, transparent 55%)',
                    pointerEvents: 'none',
                  }} />
                  <img
                    src={ngoPhoto}
                    alt="Sahasrajit Foundation — Field Work"
                    style={{
                      width: '100%',
                      height: 'clamp(380px, 46vw, 650px)',
                      objectFit: 'cover',
                      display: 'block',
                      filter: 'brightness(0.92) contrast(1.06)',
                    }}
                  />
                  <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 3,
                    padding: '18px 22px',
                    background: 'linear-gradient(to top, rgba(7,9,15,0.88), transparent)',
                  }}>
                    <p style={{
                      margin: 0, fontSize: '0.8rem',
                      color: 'rgba(240,236,228,0.75)',
                      fontStyle: 'italic', letterSpacing: '0.03em',
                    }}>
                      "Reaching those who need it most"
                    </p>
                  </div>
                </div>
              </div>

              {/* STATS */}
              <div style={{
                marginTop: 48,
                opacity: statsFade,
                pointerEvents: statsFade < 0.1 ? 'none' : 'auto',
                transition: 'opacity 0.05s linear',
              }}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 1,
                  background: 'var(--glass-border)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  maxWidth: 760,
                  margin: '0 auto',
                  boxShadow: 'var(--glass-shadow)',
                }}>
                  {aboutData.stats.map((s, i) => (
                    <div key={i} style={{
                      background: 'var(--glass-bg)',
                      backdropFilter: 'blur(24px)',
                      WebkitBackdropFilter: 'blur(24px)',
                      padding: '24px 16px',
                      textAlign: 'center',
                      borderRight: i < 3 ? '1px solid var(--glass-border)' : 'none',
                    }}>
                      <div style={{
                        fontFamily: 'Cormorant Garamond',
                        fontSize: 'clamp(1.5rem, 2.5vw, 2rem)',
                        fontWeight: 600, color: 'var(--accent)', lineHeight: 1,
                      }}>{s.value}</div>
                      <div style={{
                        fontSize: '0.7rem', fontWeight: 500, letterSpacing: '0.1em',
                        textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: 6,
                      }}>{s.label}</div>
                    </div>
                  ))}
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
          #home .container > div > div > div:last-child > div {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
      `}</style>
    </>
  )
}