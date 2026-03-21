import { useState, useRef, useEffect } from 'react'
import { contactData } from '../data/content'

export default function Contact() {
  const headRef = useRef(null)
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (!headRef.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) }
    }, { threshold: 0.1 })
    obs.observe(headRef.current)
    return () => obs.disconnect()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    await new Promise(r => setTimeout(r, 1200))
    setSending(false)
    setSent(true)
  }

  const contactItems = [
    { icon: '✉', label: 'Email', value: contactData.email, href: `mailto:${contactData.email}` },
    { icon: '☎', label: 'Phone', value: contactData.phone, href: `tel:${contactData.phone}` },
    { icon: '📍', label: 'Address', value: contactData.address, href: null },
    { icon: '🕐', label: 'Hours', value: contactData.hours, href: null },
  ]

  return (
    <section id="contact" className="section" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container">
        <div ref={headRef} className="reveal" style={{ marginBottom: 64 }}>
          <span className="section-label">Get In Touch</span>
          <h2 className="section-title">We'd Love to<br /><em style={{ fontStyle:'italic', color:'var(--accent)' }}>Hear From You</em></h2>
          <p className="section-subtitle">Whether you want to volunteer, collaborate, or simply know more — our doors are always open.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 32, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {contactItems.map((item, i) => (
              <div key={i} className="glass" style={{ padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                  background: 'var(--accent-dim)', border: '1px solid rgba(200,164,90,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem'
                }}>{item.icon}</div>
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 4 }}>{item.label}</div>
                  {item.href
                    ? <a href={item.href} style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{item.value}</a>
                    : <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>{item.value}</p>
                  }
                </div>
              </div>
            ))}

            <div className="glass" style={{ padding: '20px 24px' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 16 }}>Follow Us</div>
              <div style={{ display: 'flex', gap: 12 }}>
                {[
                  { icon: 'f', label: 'Facebook', href: contactData.facebook, color: '#93c5fd' },
                  { icon: '📷', label: 'Instagram', href: contactData.instagram, color: '#f9a8d4' },
                ].map((s, i) => (
                  <a key={i} href={s.href} target="_blank" rel="noopener noreferrer" style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
                    borderRadius: 100, border: `1px solid ${s.color}33`,
                    background: `${s.color}11`, color: s.color, fontSize: '0.85rem',
                    fontWeight: 500, transition: 'all 0.2s', textDecoration: 'none'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = `${s.color}22`; e.currentTarget.style.transform = 'translateY(-2px)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = `${s.color}11`; e.currentTarget.style.transform = 'none' }}>
                    <span>{s.icon}</span> {s.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="glass" style={{ padding: '36px 32px' }}>
            {!sent ? (
              <form onSubmit={handleSubmit}>
                <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: 28 }}>
                  Send a Quick Message
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div className="form-group">
                      <label>Name</label>
                      <input type="text" placeholder="Your name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Subject</label>
                    <input type="text" placeholder="What's it about?" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label>Message</label>
                    <textarea placeholder="Your message here..." value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} required />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={sending} style={{ justifyContent: 'center' }}>
                    {sending ? 'Sending...' : 'Send Message →'}
                  </button>
                </div>
              </form>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', margin: '0 auto 20px', background: 'rgba(110,231,183,0.1)', border: '2px solid rgba(110,231,183,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem' }}>✓</div>
                <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: 10 }}>Message Sent!</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 24 }}>We'll get back to you within 1–2 working days.</p>
                <button className="btn btn-secondary" onClick={() => { setSent(false); setForm({ name:'',email:'',subject:'',message:'' }) }}>
                  Send Another Message
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          #contact .container > div:last-child { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  )
}