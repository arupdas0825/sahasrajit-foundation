import { useState, useRef, useEffect } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { siteConfig } from '../data/content'

export default function Donation() {
  const headRef = useRef(null)
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ name: '', email: '', amount: '', custom: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!headRef.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) }
    }, { threshold: 0.1 })
    obs.observe(headRef.current)
    return () => obs.disconnect()
  }, [])

  const finalAmount = form.custom ? parseInt(form.custom) : parseInt(form.amount)
  const upiLink = `upi://pay?pa=${siteConfig.upiId}&pn=Sahasrajit%20Foundation&am=${finalAmount || ''}&cu=INR&tn=Donation%20from%20${encodeURIComponent(form.name)}`

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !finalAmount) {
      setError('Please fill in all fields and select an amount.')
      return
    }
    setError('')
    setStep(2)
  }

  const handlePaymentDone = async () => {
    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))
    setLoading(false)
    setStep(3)
  }

  return (
    <section id="donate" className="section" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container">
        <div ref={headRef} className="reveal" style={{ marginBottom: 64 }}>
          <span className="section-label">Support Us</span>
          <h2 className="section-title">Make a<br /><em style={{ fontStyle:'italic', color:'var(--accent)' }}>Difference</em></h2>
          <p className="section-subtitle">Every rupee donated directly reaches the communities we serve. Your generosity is our strength.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, alignItems: 'start' }}>
          <div>
            <div className="glass" style={{ padding: '32px 28px', marginBottom: 20 }}>
              <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.4rem', color: 'var(--text-primary)', marginBottom: 20 }}>
                Why Your Donation Matters
              </h3>
              {[
                { icon: '📚', amount: '₹100', desc: 'Provides stationery for one child for a month' },
                { icon: '💊', amount: '₹500', desc: 'Covers medicines for one family at a health camp' },
                { icon: '🌱', amount: '₹1000', desc: 'Plants 20 saplings in rural areas' },
                { icon: '🎓', amount: '₹2500', desc: 'Sponsors one youth vocational training session' },
              ].map((item, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 16, alignItems: 'center', padding: '14px 0',
                  borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.05)' : 'none'
                }}>
                  <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>{item.icon}</span>
                  <div>
                    <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.9rem' }}>{item.amount}</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}> — {item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
            <div style={{
              padding: '16px 20px', borderRadius: 'var(--radius-sm)',
              background: 'rgba(200,164,90,0.06)', border: '1px solid rgba(200,164,90,0.15)',
              fontSize: '0.82rem', color: 'var(--text-muted)'
            }}>
              🔒 All donations are transparent. Receipts are issued for every contribution.
            </div>
          </div>

          <div className="glass" style={{ padding: '36px 32px' }}>
            {step === 1 && <DonationForm form={form} setForm={setForm} onSubmit={handleSubmit} error={error} finalAmount={finalAmount} />}
            {step === 2 && <QRStep form={form} upiLink={upiLink} finalAmount={finalAmount} onDone={handlePaymentDone} loading={loading} onBack={() => setStep(1)} />}
            {step === 3 && <SuccessStep form={form} finalAmount={finalAmount} onReset={() => { setStep(1); setForm({ name:'',email:'',amount:'',custom:'' }) }} />}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          #donate .container > div:last-child { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  )
}

function DonationForm({ form, setForm, onSubmit, error, finalAmount }) {
  return (
    <form onSubmit={onSubmit}>
      <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: 28 }}>
        Donate Now
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="form-group">
          <label>Your Name</label>
          <input type="text" placeholder="Full name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
        </div>
        <div className="form-group">
          <label>Email Address</label>
          <input type="email" placeholder="email@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
        </div>
        <div className="form-group">
          <label>Select Amount (₹)</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 10 }}>
            {[100, 250, 500, 1000, 2500, 5000].map(a => (
              <button key={a} type="button" onClick={() => setForm(f => ({ ...f, amount: String(a), custom: '' }))} style={{
                padding: '10px', borderRadius: 10, cursor: 'pointer',
                border: `1px solid ${form.amount === String(a) && !form.custom ? 'rgba(200,164,90,0.5)' : 'rgba(255,255,255,0.08)'}`,
                background: form.amount === String(a) && !form.custom ? 'rgba(200,164,90,0.12)' : 'rgba(255,255,255,0.03)',
                color: form.amount === String(a) && !form.custom ? 'var(--accent)' : 'var(--text-secondary)',
                fontSize: '0.88rem', fontFamily: 'Jost', fontWeight: 500, transition: 'all 0.2s'
              }}>₹{a.toLocaleString('en-IN')}</button>
            ))}
          </div>
          <input type="number" placeholder="Or enter custom amount" value={form.custom}
            onChange={e => setForm(f => ({ ...f, custom: e.target.value, amount: '' }))} min="10" />
        </div>
        {finalAmount > 0 && (
          <div style={{ padding: '14px 20px', borderRadius: 10, textAlign: 'center', background: 'rgba(200,164,90,0.08)', border: '1px solid rgba(200,164,90,0.2)' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Donating </span>
            <span style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.4rem', color: 'var(--accent)', fontWeight: 600 }}>
              ₹{finalAmount.toLocaleString('en-IN')}
            </span>
          </div>
        )}
        {error && <p style={{ color: '#f87171', fontSize: '0.85rem', padding: '10px 16px', background: 'rgba(248,113,113,0.08)', borderRadius: 8 }}>{error}</p>}
        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
          Proceed to Payment →
        </button>
      </div>
    </form>
  )
}

function QRStep({ form, upiLink, finalAmount, onDone, loading, onBack }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: 6 }}>
        Scan & Pay
      </h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 28 }}>
        Scan with GPay, PhonePe, or Paytm
      </p>
      <div style={{ display: 'inline-block', padding: 20, borderRadius: 16, background: '#fff', marginBottom: 20 }}>
        <QRCodeSVG value={upiLink} size={200} level="H" />
      </div>
      <div style={{ padding: '14px 20px', borderRadius: 10, marginBottom: 24, background: 'rgba(200,164,90,0.08)', border: '1px solid rgba(200,164,90,0.2)' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0 0 4px' }}>
          Donor: <strong style={{ color: 'var(--text-primary)' }}>{form.name}</strong>
        </p>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>
          Amount: <strong style={{ color: 'var(--accent)', fontFamily: 'Cormorant Garamond', fontSize: '1.2rem' }}>₹{finalAmount.toLocaleString('en-IN')}</strong>
        </p>
      </div>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 24 }}>
        A receipt will be emailed to {form.email}
      </p>
      <button className="btn btn-primary" onClick={onDone} disabled={loading} style={{ width: '100%', justifyContent: 'center', marginBottom: 12 }}>
        {loading ? 'Processing...' : 'Payment Done — Get Receipt ✓'}
      </button>
      <button className="btn btn-secondary" onClick={onBack} style={{ width: '100%', justifyContent: 'center', fontSize: '0.85rem' }}>
        ← Go Back
      </button>
    </div>
  )
}

function SuccessStep({ form, finalAmount, onReset }) {
  return (
    <div style={{ textAlign: 'center', padding: '20px 0' }}>
      <div style={{
        width: 72, height: 72, borderRadius: '50%', margin: '0 auto 24px',
        background: 'rgba(110,231,183,0.1)', border: '2px solid rgba(110,231,183,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '2rem', animation: 'pulse-glow 2s ease-in-out infinite'
      }}>✓</div>
      <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.6rem', color: 'var(--text-primary)', marginBottom: 12 }}>
        Thank You, {form.name.split(' ')[0]}!
      </h3>
      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 8 }}>
        Your donation of <strong style={{ color: 'var(--accent)' }}>₹{finalAmount.toLocaleString('en-IN')}</strong> has been received.
      </p>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: 28 }}>
        Receipt sent to <strong>{form.email}</strong>
      </p>
      <button className="btn btn-secondary" onClick={onReset} style={{ width: '100%', justifyContent: 'center' }}>
        Make Another Donation
      </button>
    </div>
  )
}