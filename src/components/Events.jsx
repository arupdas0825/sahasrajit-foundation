import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore'
import { db } from '../firebase'
import { eventsData as staticData } from '../data/content'

export default function Events() {
  const headRef = useRef(null)
  const [upcoming, setUpcoming] = useState([])
  const [pastHighlights, setPastHighlights] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!headRef.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) }
    }, { threshold: 0.1 })
    obs.observe(headRef.current)
    return () => obs.disconnect()
  }, [])

  // Load from Firestore, fallback to static data
  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'events'), orderBy('createdAt', 'desc')))
        const all = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        if (all.length > 0) {
          setUpcoming(all.filter(e => e.type === 'upcoming'))
          setPastHighlights(all.filter(e => e.type === 'past').slice(0, 3))
        } else {
          // fallback to static content.js data
          setUpcoming(staticData.upcoming)
          setPastHighlights(staticData.past.slice(0, 3))
        }
      } catch {
        setUpcoming(staticData.upcoming)
        setPastHighlights(staticData.past.slice(0, 3))
      }
      setLoading(false)
    }
    load()
  }, [])

  return (
    <section id="events" className="section" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container">

        <div ref={headRef} className="reveal" style={{ marginBottom: 52 }}>
          <span className="section-label">Events</span>
          <h2 className="section-title">
            Where Community<br />
            <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>Comes Alive</em>
          </h2>
          <p className="section-subtitle">
            A glimpse of our recent events — moments that brought communities together.
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            Loading events...
          </div>
        ) : (
          <>
            {/* Upcoming */}
            {upcoming.length > 0 && (
              <div style={{ marginBottom: 52 }}>
                <div style={{ marginBottom: 20 }}>
                  <div style={{
                    padding: '5px 16px', borderRadius: 100, display: 'inline-flex',
                    background: 'rgba(200,164,90,0.12)', border: '1px solid rgba(200,164,90,0.25)',
                  }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      ✦ Upcoming
                    </span>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
                  {upcoming.map((event, i) => (
                    <UpcomingCard key={event.id} event={event} index={i} />
                  ))}
                </div>
              </div>
            )}

            {/* Past highlights */}
            {pastHighlights.length > 0 && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                  <div style={{
                    padding: '5px 16px', borderRadius: 100, display: 'inline-flex',
                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                  }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      ✦ Past Events
                    </span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
                  {pastHighlights.map((event, i) => (
                    <PastCard key={event.id} event={event} index={i} />
                  ))}
                </div>

                {/* More Events CTA */}
                <div style={{
                  textAlign: 'center', padding: '28px 24px', borderRadius: 16,
                  background: 'rgba(200,164,90,0.04)', border: '1px solid rgba(200,164,90,0.12)',
                }}>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: 16, fontSize: '0.95rem' }}>
                    Explore the full timeline of our events, campaigns, and community programmes
                  </p>
                  <Link to="/events" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                    Explore All Events →
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        @media (max-width: 900px) {
          #events .container > div:nth-child(4) > div:nth-child(2) {
            grid-template-columns: 1fr 1fr !important;
          }
        }
        @media (max-width: 600px) {
          #events .container > div:nth-child(3) > div:last-child,
          #events .container > div:nth-child(4) > div:nth-child(2) {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  )
}

function UpcomingCard({ event, index }) {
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
    <div ref={ref} className="reveal glass" style={{
      padding: '24px 26px', position: 'relative', overflow: 'hidden',
      transitionDelay: `${index * 0.1}s`,
    }}>
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
        background: 'linear-gradient(to bottom, var(--accent), rgba(200,164,90,0.2))',
      }} />
      {event.photos && event.photos.length > 0 && (
        <img src={event.photos[0]} alt={event.title} style={{
          width: '100%', height: 160, objectFit: 'cover', borderRadius: 10, marginBottom: 14, display: 'block',
        }} />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
        <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.15rem', color: 'var(--text-primary)', flex: 1 }}>
          {event.title}
        </h3>
        {event.registration && (
          <span style={{
            padding: '2px 10px', borderRadius: 100, fontSize: '0.68rem', fontWeight: 600, flexShrink: 0, marginLeft: 8,
            background: 'rgba(200,164,90,0.15)', border: '1px solid rgba(200,164,90,0.3)', color: 'var(--accent)',
          }}>Open</span>
        )}
      </div>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 10 }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>📅 {event.date}</span>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>📍 {event.location}</span>
      </div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.75, margin: 0 }}>
        {event.description}
      </p>
    </div>
  )
}

function PastCard({ event, index }) {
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
    <Link to={`/events/${event.slug}`} style={{ textDecoration: 'none' }}>
      <div ref={ref} className="reveal glass" style={{
        padding: '0', position: 'relative', overflow: 'hidden',
        transitionDelay: `${index * 0.1}s`, cursor: 'pointer',
      }}>
        {event.photos && event.photos.length > 0 ? (
          <div style={{ position: 'relative' }}>
            <img src={event.photos[0]} alt={event.title} style={{
              width: '100%', height: 160, objectFit: 'cover', display: 'block',
            }} />
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(7,9,15,0.9) 0%, transparent 55%)',
            }} />
          </div>
        ) : (
          <div style={{
            height: 100, background: 'rgba(255,255,255,0.03)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem',
          }}>📅</div>
        )}
        <div style={{ padding: '16px 18px' }}>
          <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: 6 }}>
            {event.title}
          </h3>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: 10 }}>
            📅 {event.date} {event.attendees && `· 👥 ${event.attendees}`}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>View details →</span>
        </div>
      </div>
    </Link>
  )
}