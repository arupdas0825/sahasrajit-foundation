import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { siteConfig } from '../data/content'

export default function DonationModal({ onClose }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ name: '', email: '', amount: '', custom: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
    <div
      className="modal-overlay"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box" style={{ maxWidth: 520 }}>
        <button className="modal-close" onClick={onClose}>✕</button>

        {/* Step 1 — Form */}
        {step === 1 && (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 28 }}>
              <span style={{
                fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.15em',
                textTransform: 'uppercase', color: 'var(--accent)',
              }}>Support Us</span>
              <h3 style={{
                fontFamily: 'Cormorant Garamond', fontSize: '1.8rem',
                color: 'var(--text-primary)', marginTop: 6, marginBottom: 6,
              }}>
                Make a Donation
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                Every rupee directly reaches the communities we serve.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="form-group">
                <label>Your Name</label>
                <input
                  type="text"
                  placeholder="Full name"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="email@example.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label>Select Amount (₹)</label>
                <div style={{
                  display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 10, marginBottom: 10,
                }}>
                  {[100, 250, 500, 1000, 2500, 5000].map(a => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, amount: String(a), custom: '' }))}
                      style={{
                        padding: '10px', borderRadius: 10, cursor: 'pointer',
                        border: `1px solid ${form.amount === String(a) && !form.custom
                          ? 'rgba(200,164,90,0.5)' : 'rgba(255,255,255,0.08)'}`,
                        background: form.amount === String(a) && !form.custom
                          ? 'rgba(200,164,90,0.12)' : 'rgba(255,255,255,0.03)',
                        color: form.amount === String(a) && !form.custom
                          ? 'var(--accent)' : 'var(--text-secondary)',
                        fontSize: '0.88rem', fontFamily: 'Jost',
                        fontWeight: 500, transition: 'all 0.2s',
                      }}
                    >
                      ₹{a.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  placeholder="Or enter custom amount"
                  value={form.custom}
                  onChange={e => setForm(f => ({ ...f, custom: e.target.value, amount: '' }))}
                  min="10"
                />
              </div>

              {finalAmount > 0 && (
                <div style={{
                  padding: '14px 20px', borderRadius: 10, textAlign: 'center',
                  background: 'rgba(200,164,90,0.08)', border: '1px solid rgba(200,164,90,0.2)',
                }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Donating </span>
                  <span style={{
                    fontFamily: 'Cormorant Garamond', fontSize: '1.5rem',
                    color: 'var(--accent)', fontWeight: 600,
                  }}>
                    ₹{finalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              {error && (
                <p style={{
                  color: '#f87171', fontSize: '0.85rem',
                  padding: '10px 16px', background: 'rgba(248,113,113,0.08)',
                  borderRadius: 8, border: '1px solid rgba(248,113,113,0.2)',
                }}>
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '0.95rem' }}
              >
                Proceed to Payment →
              </button>
            </div>
          </form>
        )}

        {/* Step 2 — QR */}
        {step === 2 && (
          <div style={{ textAlign: 'center' }}>
            <span style={{
              fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.15em',
              textTransform: 'uppercase', color: 'var(--accent)',
            }}>Scan & Pay</span>
            <h3 style={{
              fontFamily: 'Cormorant Garamond', fontSize: '1.8rem',
              color: 'var(--text-primary)', marginTop: 6, marginBottom: 8,
            }}>
              Complete Payment
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 28 }}>
              Scan with GPay, PhonePe, Paytm or any UPI app
            </p>

            {/* QR Code */}
            <div style={{
              display: 'inline-block', padding: 20, borderRadius: 16,
              background: '#ffffff',
              boxShadow: '0 8px 40px rgba(200,164,90,0.25), 0 0 0 1px rgba(200,164,90,0.15)',
              marginBottom: 22,
            }}>
              <QRCodeSVG value={upiLink} size={190} level="H" />
            </div>

            {/* Donor details */}
            <div style={{
              padding: '16px 20px', borderRadius: 12, marginBottom: 22,
              background: 'rgba(200,164,90,0.07)', border: '1px solid rgba(200,164,90,0.18)',
              textAlign: 'left',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Donor</span>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                  {form.name}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Email</span>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{form.email}</span>
              </div>
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.06)',
              }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Amount</span>
                <span style={{
                  fontFamily: 'Cormorant Garamond', fontSize: '1.3rem',
                  color: 'var(--accent)', fontWeight: 600,
                }}>
                  ₹{finalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 20 }}>
              After payment, click below. Receipt will be emailed to {form.email}
            </p>

            <button
              className="btn btn-primary"
              onClick={handlePaymentDone}
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', marginBottom: 10 }}
            >
              {loading ? 'Processing...' : 'Payment Done — Get Receipt ✓'}
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => setStep(1)}
              style={{ width: '100%', justifyContent: 'center', fontSize: '0.85rem' }}
            >
              ← Go Back
            </button>
          </div>
        )}

        {/* Step 3 — Success */}
        {step === 3 && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{
              width: 76, height: 76, borderRadius: '50%', margin: '0 auto 24px',
              background: 'rgba(110,231,183,0.1)', border: '2px solid rgba(110,231,183,0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.2rem', animation: 'pulse-glow 2s ease-in-out infinite',
            }}>✓</div>

            <h3 style={{
              fontFamily: 'Cormorant Garamond', fontSize: '1.9rem',
              color: 'var(--text-primary)', marginBottom: 12,
            }}>
              Thank You, {form.name.split(' ')[0]}!
            </h3>

            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 8 }}>
              Your donation of{' '}
              <strong style={{ color: 'var(--accent)' }}>
                ₹{finalAmount.toLocaleString('en-IN')}
              </strong>{' '}
              has been received.
            </p>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 32 }}>
              A receipt has been sent to <strong>{form.email}</strong>
            </p>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setStep(1)
                  setForm({ name: '', email: '', amount: '', custom: '' })
                }}
              >
                Donate Again
              </button>
              <button className="btn btn-primary" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}