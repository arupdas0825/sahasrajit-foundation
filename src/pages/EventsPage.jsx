import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'
import { db } from '../firebase'
import { eventsData as staticData } from '../data/content'

export default function EventsPage() {
  const [upcoming, setUpcoming] = useState([])
  const [past, setPast] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    window.scrollTo(0, 0)
    const load = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'events'), orderBy('createdAt', 'desc')))
        const all = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        if (all.length > 0) {
          setUpcoming(all.filter(e => e.type === 'upcoming'))
          setPast(all.filter(e => e.type === 'past'))
        } else {
          setUpcoming(staticData.upcoming)
          setPast(staticData.past)
        }
      } catch {
        setUpcoming(staticData.upcoming)
        setPast(staticData.past)
      }
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div style={{ minHeight: '100vh', paddingTop: '100px', paddingBottom: '80px', position: 'relative', zIndex: 1 }}>
      <div className="container">

        <Link to="/" style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 40,
          textDecoration: 'none',
        }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
          ← Back to Home
        </Link>

        <div style={{ marginBottom: 56 }}>
          <span className="section-label">All Events</span>
          <h1 className="section-title">
            Our Events &<br />
            <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>Programmes</em>
          </h1>
          <p className="section-subtitle">Every event is a step toward a more just and compassionate society.</p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
            Loading events...
          </div>
        ) : (
          <>
            {/* Upcoming */}
            {upcoming.length > 0 && (
              <div style={{ marginBottom: 56 }}>
                <div style={{ marginBottom: 24 }}>
                  <div style={{
                    padding: '6px 18px', borderRadius: 100, display: 'inline-flex',
                    background: 'rgba(200,164,90,0.12)', border: '1px solid rgba(200,164,90,0.25)',
                  }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      ✦ Upcoming Events
                    </span>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
                  {upcoming.map(event => (
                    <UpcomingFullCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            )}

            {/* Past */}
            {past.length > 0 && (
              <div>
                <div style={{ marginBottom: 24 }}>
                  <div style={{
                    padding: '6px 18px', borderRadius: 100, display: 'inline-flex',
                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                  }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      ✦ Past Events
                    </span>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
                  {past.map(event => (
                    <PastFullCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            )}

            {upcoming.length === 0 && past.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                No events yet.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function UpcomingFullCard({ event }) {
  return (
    <div className="glass" style={{ overflow: 'hidden', position: 'relative' }}>
      {event.photos && event.photos.length > 0 && (
        <img src={event.photos[0]} alt={event.title} style={{ width: '100%', height: 180, objectFit: 'cover', display: 'block' }} />
      )}
      <div style={{ padding: '22px 24px', position: 'relative' }}>
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
          background: 'linear-gradient(to bottom, var(--accent), rgba(200,164,90,0.2))',
        }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.2rem', color: 'var(--text-primary)', flex: 1 }}>
            {event.title}
          </h3>
          {event.registration && (
            <span style={{
              padding: '3px 12px', borderRadius: 100, fontSize: '0.7rem', fontWeight: 600, flexShrink: 0, marginLeft: 10,
              background: 'rgba(200,164,90,0.15)', border: '1px solid rgba(200,164,90,0.3)', color: 'var(--accent)',
            }}>Open</span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 10 }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--accent)' }}>📅 {event.date}</span>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>📍 {event.location}</span>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.75, margin: 0 }}>
          {event.description}
        </p>
      </div>
    </div>
  )
}

function PastFullCard({ event }) {
  return (
    <Link to={`/events/${event.slug}`} style={{ textDecoration: 'none' }}>
      <div className="glass" style={{ overflow: 'hidden', cursor: 'pointer', height: '100%' }}>
        {event.photos && event.photos.length > 0 && (
          <img src={event.photos[0]} alt={event.title} style={{ width: '100%', height: 180, objectFit: 'cover', display: 'block' }} />
        )}
        <div style={{ padding: '22px 24px', position: 'relative' }}>
          <div style={{
            position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
            background: 'rgba(255,255,255,0.1)',
          }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.2rem', color: 'var(--text-primary)', flex: 1 }}>
              {event.title}
            </h3>
            <span style={{
              padding: '3px 12px', borderRadius: 100, fontSize: '0.7rem', flexShrink: 0, marginLeft: 10,
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)',
            }}>Completed</span>
          </div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 10 }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>📅 {event.date}</span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>📍 {event.location}</span>
            {event.attendees && <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>👥 {event.attendees}</span>}
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.75, margin: '0 0 12px' }}>
            {event.description}
          </p>
          <span style={{ fontSize: '0.78rem', color: 'var(--accent)' }}>View details & photos →</span>
        </div>
      </div>
    </Link>
  )
}