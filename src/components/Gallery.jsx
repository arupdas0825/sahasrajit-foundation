import { useEffect, useRef, useState } from 'react'
import { galleryData } from '../data/content'

// ── Placeholder when no photo is set ──
function PhotoPlaceholder({ title, category, height = 200 }) {
  const colors = {
    Work: 'rgba(96,165,250,0.12)',
    Events: 'rgba(200,164,90,0.12)',
    Team: 'rgba(110,231,183,0.12)',
  }
  const borders = {
    Work: 'rgba(96,165,250,0.2)',
    Events: 'rgba(200,164,90,0.2)',
    Team: 'rgba(110,231,183,0.2)',
  }
  return (
    <div style={{
      width: '100%',
      height,
      background: colors[category] || 'rgba(255,255,255,0.04)',
      border: `1px dashed ${borders[category] || 'rgba(255,255,255,0.1)'}`,
      borderRadius: 12,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    }}>
      <span style={{ fontSize: '2rem' }}>🖼️</span>
      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0 12px' }}>
        {title}
      </span>
      <span style={{
        fontSize: '0.68rem', color: 'var(--accent)',
        padding: '2px 10px', borderRadius: 100,
        background: 'var(--accent-dim)', border: '1px solid rgba(200,164,90,0.2)',
      }}>
        {category}
      </span>
    </div>
  )
}

// ── Auto-sliding highlight strip (homepage) ──
export function GalleryHighlight() {
  const trackRef = useRef(null)
  const items = [...galleryData.highlights, ...galleryData.highlights] // duplicate for infinite loop

  return (
    <div style={{
      overflow: 'hidden',
      position: 'relative',
      padding: '8px 0',
    }}>
      {/* Fade edges */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: 80, zIndex: 2,
        background: 'linear-gradient(to right, var(--bg-primary), transparent)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', right: 0, top: 0, bottom: 0, width: 80, zIndex: 2,
        background: 'linear-gradient(to left, var(--bg-primary), transparent)',
        pointerEvents: 'none',
      }} />

      <div
        ref={trackRef}
        style={{
          display: 'flex',
          gap: 20,
          animation: 'slideLeft 28s linear infinite',
          width: 'max-content',
        }}
      >
        {items.map((item, i) => (
          <div
            key={i}
            style={{
              width: 220,
              flexShrink: 0,
              borderRadius: 14,
              overflow: 'hidden',
              border: '1px solid var(--glass-border)',
              background: 'var(--glass-bg)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}
          >
            {item.photo ? (
              <img
                src={item.photo}
                alt={item.title}
                style={{ width: '100%', height: 140, objectFit: 'cover', display: 'block' }}
              />
            ) : (
              <PhotoPlaceholder title={item.title} category={item.category} height={140} />
            )}
            <div style={{ padding: '10px 14px' }}>
              <p style={{
                margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)',
                fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {item.title}
              </p>
              <span style={{
                fontSize: '0.68rem', color: 'var(--accent)',
                letterSpacing: '0.08em', textTransform: 'uppercase',
              }}>
                {item.category}
              </span>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes slideLeft {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}

// ── Full Gallery Section ──
export default function Gallery() {
  const headRef = useRef(null)
  const [tab, setTab] = useState('past')

  useEffect(() => {
    if (!headRef.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) }
    }, { threshold: 0.1 })
    obs.observe(headRef.current)
    return () => obs.disconnect()
  }, [])

  const tabs = [
    { key: 'past',    label: 'Past',    emoji: '📸' },
    { key: 'present', label: 'Present', emoji: '✨' },
    { key: 'future',  label: 'Upcoming',emoji: '🔮' },
  ]

  const photos = galleryData[tab] || []

  return (
    <section id="gallery" className="section" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container">

        {/* Header */}
        <div ref={headRef} className="reveal" style={{ marginBottom: 48 }}>
          <span className="section-label">Gallery</span>
          <h2 className="section-title">
            Moments That<br />
            <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>Define Us</em>
          </h2>
          <p className="section-subtitle">
            A visual journey through our work, events, and the lives we've touched.
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 36, flexWrap: 'wrap' }}>
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                padding: '9px 22px',
                borderRadius: 100,
                fontSize: '0.85rem',
                fontFamily: 'Jost',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                border: 'none',
                background: tab === t.key ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
                color: tab === t.key ? '#07090f' : 'var(--text-secondary)',
                outline: '1px solid',
                outlineColor: tab === t.key ? 'transparent' : 'var(--glass-border)',
              }}
            >
              {t.emoji} {t.label}
            </button>
          ))}
        </div>

        {/* Photo Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: 16,
        }}>
          {photos.map((item, i) => (
            <GalleryCard key={item.id} item={item} index={i} />
          ))}
        </div>

        {/* Add photos hint */}
        <div style={{
          marginTop: 32,
          padding: '16px 24px',
          borderRadius: 12,
          background: 'rgba(200,164,90,0.05)',
          border: '1px dashed rgba(200,164,90,0.2)',
          textAlign: 'center',
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
        }}>
          📁 To add photos — open <code style={{ color: 'var(--accent)', fontSize: '0.8rem' }}>src/data/content.js</code> and add photo paths in the <code style={{ color: 'var(--accent)', fontSize: '0.8rem' }}>galleryData</code> section
        </div>

      </div>

      <style>{`
        @media (max-width: 600px) {
          #gallery .container > div:nth-child(4) {
            grid-template-columns: 1fr 1fr !important;
          }
        }
      `}</style>
    </section>
  )
}

function GalleryCard({ item, index }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) }
    }, { threshold: 0.1 })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className="reveal glass"
      style={{
        borderRadius: 14,
        overflow: 'hidden',
        transitionDelay: `${(index % 4) * 0.07}s`,
        cursor: 'pointer',
      }}
    >
      {item.photo ? (
        <img
          src={item.photo}
          alt={item.title}
          style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }}
        />
      ) : (
        <PhotoPlaceholder title={item.title} category={item.category} height={200} />
      )}
      <div style={{ padding: '14px 16px' }}>
        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
          {item.title}
        </p>
        <div style={{ display: 'flex', gap: 8, marginTop: 6, alignItems: 'center' }}>
          <span style={{
            fontSize: '0.68rem', color: 'var(--accent)',
            padding: '2px 10px', borderRadius: 100,
            background: 'var(--accent-dim)', border: '1px solid rgba(200,164,90,0.2)',
          }}>
            {item.category}
          </span>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.date}</span>
        </div>
      </div>
    </div>
  )
}