import { useEffect, useRef, useState } from 'react'
import { workData } from '../data/content'

const categoryColors = {
  'Education': 'rgba(96,165,250,0.15)',
  'Healthcare': 'rgba(52,211,153,0.15)',
  'Skill Development': 'rgba(251,191,36,0.15)',
  'Environment': 'rgba(110,231,183,0.15)',
}
const categoryBorder = {
  'Education': 'rgba(96,165,250,0.3)',
  'Healthcare': 'rgba(52,211,153,0.3)',
  'Skill Development': 'rgba(251,191,36,0.3)',
  'Environment': 'rgba(110,231,183,0.3)',
}
const categoryText = {
  'Education': '#93c5fd',
  'Healthcare': '#6ee7b7',
  'Skill Development': '#fcd34d',
  'Environment': '#6ee7b7',
}

export default function Work() {
  const headRef = useRef(null)
  const [filter, setFilter] = useState('All')
  const categories = ['All', ...new Set(workData.map(w => w.category))]
  const filtered = filter === 'All' ? workData : workData.filter(w => w.category === filter)

  useEffect(() => {
    if (!headRef.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) }
    }, { threshold: 0.1 })
    obs.observe(headRef.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section id="work" className="section" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container">
        <div ref={headRef} className="reveal" style={{ marginBottom: 48 }}>
          <span className="section-label">Our Impact</span>
          <h2 className="section-title">What We've<br /><em style={{ fontStyle:'italic', color:'var(--accent)' }}>Done</em></h2>
          <p className="section-subtitle">A chronicle of our work across education, health, environment, and community empowerment.</p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 48 }}>
          {categories.map(c => (
            <button key={c} onClick={() => setFilter(c)} style={{
              padding: '8px 20px', borderRadius: 100, fontSize: '0.82rem',
              fontFamily: 'Jost', fontWeight: 500, letterSpacing: '0.04em',
              cursor: 'pointer', transition: 'all 0.25s ease', border: 'none',
              background: filter === c ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
              color: filter === c ? '#07090f' : 'var(--text-secondary)',
              outline: '1px solid',
              outlineColor: filter === c ? 'transparent' : 'var(--glass-border)',
            }}>
              {c}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative' }}>
          <div style={{
            position: 'absolute', left: 20, top: 0, bottom: 0, width: 1,
            background: 'linear-gradient(to bottom, var(--accent), rgba(200,164,90,0.1))'
          }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28, paddingLeft: 60 }}>
            {filtered.map((item, i) => (
              <WorkCard key={item.id} item={item} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function WorkCard({ item, index }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) }
    }, { threshold: 0.1 })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  const cat = item.category
  return (
    <div ref={ref} className="reveal glass" style={{
      padding: '28px 32px', position: 'relative', transitionDelay: `${index * 0.05}s`
    }}>
      <div style={{
        position: 'absolute', left: -49, top: 32,
        width: 10, height: 10, borderRadius: '50%',
        background: 'var(--accent)',
        border: '2px solid var(--bg-primary)',
        boxShadow: '0 0 12px rgba(200,164,90,0.5)'
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
        <div>
          <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.3rem', color: 'var(--text-primary)', marginBottom: 6 }}>
            {item.title}
          </h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{
              padding: '3px 12px', borderRadius: 100, fontSize: '0.75rem',
              background: categoryColors[cat] || 'rgba(200,164,90,0.1)',
              border: `1px solid ${categoryBorder[cat] || 'rgba(200,164,90,0.25)'}`,
              color: categoryText[cat] || 'var(--accent)'
            }}>{cat}</span>
            {item.occasion && (
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                {item.occasion}
              </span>
            )}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 500 }}>{item.date}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>📍 {item.location}</div>
        </div>
      </div>

      <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.8, marginBottom: 14 }}>
        {item.description}
      </p>
      <div style={{
        display: 'inline-flex', gap: 8, alignItems: 'center',
        padding: '6px 14px', borderRadius: 8,
        background: 'rgba(200,164,90,0.07)', border: '1px solid rgba(200,164,90,0.15)'
      }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>Impact:</span>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{item.impact}</span>
      </div>
    </div>
  )
}