import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../firebase'
import { eventsData as staticData } from '../data/content'

export default function EventDetailPage() {
  const { slug } = useParams()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    const load = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'events'), where('slug', '==', slug)))
        if (!snap.empty) {
          setEvent({ id: snap.docs[0].id, ...snap.docs[0].data() })
        } else {
          // fallback to static
          const found = staticData.past.find(e => e.slug === slug)
          setEvent(found || null)
        }
      } catch {
        const found = staticData.past.find(e => e.slug === slug)
        setEvent(found || null)
      }
      setLoading(false)
    }
    load()
  }, [slug])

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, position: 'relative' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2rem', marginBottom: 12 }}>⏳</div>
          Loading event...
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, position: 'relative' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'Cormorant Garamond', fontSize: '2rem', color: 'var(--text-primary)', marginBottom: 16 }}>
            Event not found
          </h2>
          <Link to="/events" className="btn btn-secondary">← Back to Events</Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', paddingTop: '100px', paddingBottom: '80px', position: 'relative', zIndex: 1 }}>
      <div className="container" style={{ maxWidth: 900 }}>

        {/* Breadcrumb */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 36, flexWrap: 'wrap' }}>
          <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.82rem', textDecoration: 'none' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>Home</Link>
          <span style={{ color: 'var(--text-muted)' }}>›</span>
          <Link to="/events" style={{ color: 'var(--text-muted)', fontSize: '0.82rem', textDecoration: 'none' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>Events</Link>
          <span style={{ color: 'var(--text-muted)' }}>›</span>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{event.title}</span>
        </div>

        {/* Hero photo */}
        {event.photos && event.photos.length > 0 && (
          <div style={{
            borderRadius: 20, overflow: 'hidden', marginBottom: 40,
            boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
          }}>
            <img src={event.photos[0]} alt={event.title} style={{
              width: '100%', maxHeight: 420, objectFit: 'cover', display: 'block',
            }} />
          </div>
        )}

        {/* Header */}
        <div style={{ marginBottom: 36 }}>
          <span style={{
            padding: '3px 14px', borderRadius: 100, fontSize: '0.72rem',
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            color: 'var(--text-muted)', marginBottom: 16, display: 'inline-block',
          }}>Completed</span>

          <h1 style={{
            fontFamily: 'Cormorant Garamond', fontSize: 'clamp(2rem, 5vw, 3rem)',
            color: 'var(--text-primary)', lineHeight: 1.15, marginBottom: 20,
          }}>
            {event.title}
          </h1>

          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 20 }}>
            <span style={{ fontSize: '0.88rem', color: 'var(--accent)' }}>📅 {event.date}</span>
            <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>📍 {event.location}</span>
            {event.attendees && (
              <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>👥 {event.attendees} attended</span>
            )}
          </div>
          <div style={{ height: 1, background: 'linear-gradient(90deg, var(--accent), transparent)', maxWidth: 200 }} />
        </div>

        {/* Description */}
        <div className="glass" style={{ padding: '32px 36px', marginBottom: 40 }}>
          <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.3rem', color: 'var(--text-primary)', marginBottom: 16 }}>
            About This Event
          </h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.9, fontSize: '1rem' }}>
            {event.fullDescription || event.description}
          </p>
        </div>

        {/* Photo Gallery */}
        {event.photos && event.photos.length > 1 && (
          <div style={{ marginBottom: 40 }}>
            <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: 24 }}>
              Event Photos
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
              {event.photos.map((photo, i) => (
                <div
                  key={i}
                  onClick={() => setLightbox(i)}
                  style={{
                    borderRadius: 12, overflow: 'hidden', cursor: 'pointer',
                    border: '1px solid var(--glass-border)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.02)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.4)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
                >
                  <img src={photo} alt={`${event.title} ${i + 1}`} style={{
                    width: '100%', height: 200, objectFit: 'cover', display: 'block',
                  }} />
                </div>
              ))}
            </div>
          </div>
        )}

        <Link to="/events" className="btn btn-secondary">← Back to All Events</Link>
      </div>

      {/* Lightbox */}
      {lightbox !== null && event.photos && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.92)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: 24,
          }}
        >
          <img
            src={event.photos[lightbox]}
            alt=""
            style={{ maxWidth: '90vw', maxHeight: '85vh', objectFit: 'contain', borderRadius: 12 }}
            onClick={e => e.stopPropagation()}
          />
          <button onClick={() => setLightbox(null)} style={{
            position: 'absolute', top: 20, right: 20, background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%',
            width: 40, height: 40, color: '#fff', fontSize: '1rem', cursor: 'pointer',
          }}>✕</button>
          {lightbox > 0 && (
            <button onClick={e => { e.stopPropagation(); setLightbox(l => l - 1) }} style={{
              position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)',
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '50%', width: 44, height: 44, color: '#fff', fontSize: '1.2rem', cursor: 'pointer',
            }}>‹</button>
          )}
          {lightbox < event.photos.length - 1 && (
            <button onClick={e => { e.stopPropagation(); setLightbox(l => l + 1) }} style={{
              position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)',
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '50%', width: 44, height: 44, color: '#fff', fontSize: '1.2rem', cursor: 'pointer',
            }}>›</button>
          )}
        </div>
      )}
    </div>
  )
}