import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { teamData } from '../data/content'

function MemberAvatar({ member, size = 56 }) {
  const initials = member.name.split(' ').map(n => n[0]).join('').slice(0, 2)
  const colors = ['#c8a45a', '#93c5fd', '#6ee7b7', '#f9a8d4', '#a78bfa', '#fb923c']
  const color = colors[member.id % colors.length]

  if (member.photo) {
    return (
      <img
        src={member.photo}
        alt={member.name}
        style={{
          width: size, height: size, borderRadius: '50%',
          objectFit: 'cover', border: `2px solid ${color}55`, flexShrink: 0,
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
      fontFamily: 'Cormorant Garamond', fontSize: '1.15rem',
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
        {member.responsibilities && (
          <div>
            <h4 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: 14 }}>
              Key Responsibilities
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {member.responsibilities.map((r, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 12, padding: '10px 16px', borderRadius: 10,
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

export default function Team() {
  const headRef = useRef(null)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (!headRef.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) }
    }, { threshold: 0.1 })
    obs.observe(headRef.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section id="team" className="section" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container">

        {/* Header */}
        <div ref={headRef} className="reveal" style={{ marginBottom: 52 }}>
          <span className="section-label">The People</span>
          <h2 className="section-title">
            Faces Behind the<br />
            <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>Foundation</em>
          </h2>
          <p className="section-subtitle">
            Our leadership team drives the vision and mission of Sahasrajit Foundation.
            Click on any member to learn more.
          </p>
        </div>

        {/* Leadership label */}
        <div style={{
          fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.16em',
          textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 24,
        }}>
          — Leadership —
        </div>

        {/* Leadership cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 40 }}>
          {teamData.leadership.map((m, i) => (
            <LeaderCard key={m.id} member={m} index={i} onClick={() => setSelected(m)} />
          ))}
        </div>

        {/* More members CTA */}
        <div style={{
          textAlign: 'center',
          padding: '28px 24px',
          borderRadius: 16,
          background: 'rgba(200,164,90,0.04)',
          border: '1px solid rgba(200,164,90,0.12)',
        }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 16, fontSize: '0.95rem' }}>
            Meet our entire team of dedicated volunteers and coordinators working across all programmes
          </p>
          <Link to="/team" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Meet the Full Team →
          </Link>
        </div>

      </div>

      <MemberModal member={selected} onClose={() => setSelected(null)} />

      <style>{`
        @media (max-width: 900px) {
          #team .container > div:nth-child(4) { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 600px) {
          #team .container > div:nth-child(4) { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  )
}

function LeaderCard({ member, index, onClick }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) }
    }, { threshold: 0.1 })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  const roleIcons = { President: '👑', Secretary: '📋', Treasurer: '💰' }

  return (
    <div
      ref={ref}
      className="reveal glass"
      onClick={onClick}
      style={{
        padding: '28px 24px', cursor: 'pointer',
        transitionDelay: `${index * 0.1}s`,
      }}
    >
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 14 }}>
        <MemberAvatar member={member} size={56} />
        <div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <h4 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.2rem', color: 'var(--text-primary)', fontWeight: 500 }}>
              {member.name}
            </h4>
            <span style={{ fontSize: '1rem' }}>{roleIcons[member.role] || '⭐'}</span>
          </div>
          <div style={{
            fontSize: '0.76rem', color: 'var(--accent)', fontWeight: 500,
            letterSpacing: '0.07em', textTransform: 'uppercase', marginTop: 3,
          }}>
            {member.role}
          </div>
        </div>
      </div>

      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.75, margin: '0 0 14px' }}>
        {member.bio}
      </p>

      <div style={{
        padding: '4px 12px', borderRadius: 8, display: 'inline-block',
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
        fontSize: '0.73rem', color: 'var(--text-muted)',
      }}>
        Click for responsibilities →
      </div>
    </div>
  )
}