import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTeamData, seedTeamIfEmpty } from '../services/siteData'

function MemberAvatar({ member, size = 64 }) {
  const initials = member.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '?'
  const colors = ['#c8a45a', '#93c5fd', '#6ee7b7', '#f9a8d4', '#a78bfa', '#fb923c']
  const color = colors[(member.name?.charCodeAt(0) || 0) % colors.length]

  if (member.photo) {
    return (
      <img
        src={member.photo}
        alt={member.name}
        style={{
          width: size, height: size, borderRadius: '50%',
          objectFit: 'cover',
          border: `2px solid ${color}55`,
          flexShrink: 0,
        }}
      />
    )
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      background: `linear-gradient(135deg, ${color}22, ${color}44)`,
      border: `2px solid ${color}55`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Cormorant Garamond',
      fontSize: size > 56 ? '1.4rem' : '1rem',
      color, fontWeight: 600,
    }}>
      {initials}
    </div>
  )
}

function MemberModal({ member, onClose }) {
  if (!member) return null
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}>✕</button>
        <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 24 }}>
          <MemberAvatar member={member} size={72} />
          <div>
            <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.6rem', color: 'var(--text-primary)' }}>
              {member.name}
            </h3>
            <div style={{ fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: 4 }}>
              {member.role}
            </div>
          </div>
        </div>
        {member.bio && (
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 24, fontSize: '0.95rem' }}>
            {member.bio}
          </p>
        )}
        {member.responsibilities && member.responsibilities.length > 0 && (
          <div>
            <h4 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: 14 }}>
              Key Responsibilities
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {member.responsibilities.map((r, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 12, alignItems: 'flex-start',
                  padding: '10px 16px', borderRadius: 10,
                  background: 'rgba(200,164,90,0.05)', border: '1px solid rgba(200,164,90,0.1)',
                }}>
                  <span style={{ color: 'var(--accent)', marginTop: 2, flexShrink: 0 }}>◆</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{r}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function MemberCard({ member, featured = false, onClick }) {
  return (
    <div className="glass" onClick={onClick} style={{
      padding: featured ? '28px 24px' : '20px 18px',
      cursor: 'pointer',
    }}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <MemberAvatar member={member} size={featured ? 60 : 48} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h4 style={{
            fontFamily: 'Cormorant Garamond',
            fontSize: featured ? '1.2rem' : '1.05rem',
            color: 'var(--text-primary)', fontWeight: 500, marginBottom: 3,
          }}>
            {member.name}
          </h4>
          <div style={{
            fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 500,
            letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 8,
          }}>
            {member.role}
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.7, margin: 0 }}>
            {member.bio}
          </p>
        </div>
      </div>
      <div style={{
        marginTop: 14, padding: '4px 12px', borderRadius: 8,
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
        fontSize: '0.73rem', color: 'var(--text-muted)', display: 'inline-block',
      }}>
        Click to view responsibilities →
      </div>
    </div>
  )
}

export default function TeamPage() {
  const [selected, setSelected] = useState(null)
  const [leadership, setLeadership] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    window.scrollTo(0, 0)
    const load = async () => {
      setLoading(true)
      try {
        await seedTeamIfEmpty()
        const data = await getTeamData()
        setLeadership(data.leadership || [])
        setMembers(data.members || [])
      } catch (err) {
        console.error('Team load error:', err)
      }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, position: 'relative' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2rem', marginBottom: 12 }}>⏳</div>
          Loading team...
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', paddingTop: '100px', paddingBottom: '80px', position: 'relative', zIndex: 1 }}>
      <div className="container">

        {/* Back */}
        <Link to="/" style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 40,
          textDecoration: 'none', transition: 'color 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
          ← Back to Home
        </Link>

        {/* Header */}
        <div style={{ marginBottom: 64 }}>
          <span className="section-label">Our Team</span>
          <h1 className="section-title">
            The People Behind the<br />
            <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>Foundation</em>
          </h1>
          <p className="section-subtitle">
            Every member brings unique skills and a shared commitment to serve.
            Click any member to learn more about their role.
          </p>
        </div>

        {/* Leadership */}
        {leadership.length > 0 && (
          <div style={{ marginBottom: 56 }}>
            <div style={{
              fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.16em',
              textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 24,
            }}>
              — Leadership —
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
              {leadership.map((m, i) => (
                <MemberCard key={m.id || i} member={m} featured onClick={() => setSelected(m)} />
              ))}
            </div>
          </div>
        )}

        {/* Core Members */}
        {members.length > 0 && (
          <div>
            <div style={{
              fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.16em',
              textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 24,
            }}>
              — Core Members —
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {members.map((m, i) => (
                <MemberCard key={m.id || i} member={m} onClick={() => setSelected(m)} />
              ))}
            </div>
          </div>
        )}

        {leadership.length === 0 && members.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
            No team members yet. Add them from the Admin Panel.
          </div>
        )}

      </div>

      <MemberModal member={selected} onClose={() => setSelected(null)} />

      <style>{`
        @media (max-width: 900px) {
          .container > div:nth-child(4) > div:last-child { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 600px) {
          .container > div:nth-child(4) > div:last-child,
          .container > div:nth-child(5) > div:last-child { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}