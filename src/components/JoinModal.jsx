import { useState, useRef } from 'react'

const STEPS = ['Personal Info', 'Contact Details', 'Confirmation']

export default function JoinModal({ onClose }) {
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [form, setForm] = useState({ name: '', age: '', gender: '', occupation: '', phone: '', email: '', address: '', city: '', skills: '' })
  const fileRef = useRef(null)

  const handlePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setPhoto(file)
    const reader = new FileReader()
    reader.onload = () => setPhotoPreview(reader.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 1500))
    setSubmitting(false)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
        <div className="modal-box" style={{ textAlign: 'center', maxWidth: 460 }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', margin: '0 auto 24px', background: 'rgba(200,164,90,0.1)', border: '2px solid rgba(200,164,90,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.2rem' }}>🎉</div>
          <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.8rem', color: 'var(--text-primary)', marginBottom: 12 }}>
            Welcome, {form.name.split(' ')[0]}!
          </h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 8 }}>
            Your application has been received. You're now part of the Sahasrajit Foundation family.
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 28 }}>
            Our team will reach out to {form.email} with next steps.
          </p>
          <button className="btn btn-primary" onClick={onClose} style={{ width: '100%', justifyContent: 'center' }}>Close</button>
        </div>
      </div>
    )
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 580 }}>
        <button className="modal-close" onClick={onClose}>✕</button>

        <div style={{ marginBottom: 28 }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--accent)' }}>
            Membership Application
          </span>
          <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.8rem', color: 'var(--text-primary)', marginTop: 6, marginBottom: 8 }}>
            Join With Us
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Become a part of our mission.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 28, alignItems: 'center' }}>
          {STEPS.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, flex: i < 2 ? 1 : 0 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                background: step > i + 1 ? 'var(--accent)' : step === i + 1 ? 'rgba(200,164,90,0.2)' : 'rgba(255,255,255,0.05)',
                border: step >= i + 1 ? '1.5px solid var(--accent)' : '1.5px solid rgba(255,255,255,0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', color: step > i + 1 ? '#07090f' : step === i + 1 ? 'var(--accent)' : 'var(--text-muted)',
                fontWeight: 600, transition: 'all 0.3s'
              }}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: '0.75rem', color: step === i + 1 ? 'var(--text-primary)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                {s}
              </span>
              {i < 2 && <div style={{ flex: 1, height: 1, background: step > i + 1 ? 'var(--accent)' : 'rgba(255,255,255,0.08)', transition: 'all 0.3s' }} />}
            </div>
          ))}
        </div>

        <form onSubmit={step === 3 ? handleSubmit : (e) => { e.preventDefault(); setStep(s => s + 1) }}>
          {step === 1 && <Step1 form={form} setForm={setForm} photo={photoPreview} onPhotoClick={() => fileRef.current.click()} />}
          {step === 2 && <Step2 form={form} setForm={setForm} />}
          {step === 3 && <Step3 form={form} photo={photoPreview} />}
          <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />

          <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
            {step > 1 && (
              <button type="button" className="btn btn-secondary" onClick={() => setStep(s => s - 1)} style={{ flex: 1, justifyContent: 'center' }}>
                ← Back
              </button>
            )}
            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ flex: 2, justifyContent: 'center' }}>
              {step < 3 ? 'Continue →' : submitting ? 'Submitting...' : 'Submit Application ✓'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Step1({ form, setForm, photo, onPhotoClick }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
        <div onClick={onPhotoClick} style={{
          width: 80, height: 80, borderRadius: '50%', cursor: 'pointer', flexShrink: 0,
          background: photo ? 'transparent' : 'rgba(255,255,255,0.04)',
          border: '2px dashed rgba(200,164,90,0.35)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden', fontSize: '1.6rem'
        }}>
          {photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '📷'}
        </div>
        <div>
          <button type="button" className="btn btn-accent" onClick={onPhotoClick} style={{ fontSize: '0.82rem', padding: '8px 18px', marginBottom: 4 }}>
            Upload Photo
          </button>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: 0 }}>JPG, PNG · Max 2MB</p>
        </div>
      </div>
      <div className="form-group">
        <label>Full Name *</label>
        <input type="text" placeholder="As on official documents" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="form-group">
          <label>Age *</label>
          <input type="number" placeholder="Your age" min="16" max="80" value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} required />
        </div>
        <div className="form-group">
          <label>Gender</label>
          <select value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
            <option value="">Select</option>
            <option>Male</option>
            <option>Female</option>
            <option>Non-binary</option>
            <option>Prefer not to say</option>
          </select>
        </div>
      </div>
      <div className="form-group">
        <label>Occupation</label>
        <input type="text" placeholder="Student / Professional / etc." value={form.occupation} onChange={e => setForm(f => ({ ...f, occupation: e.target.value }))} />
      </div>
    </div>
  )
}

function Step2({ form, setForm }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="form-group">
        <label>Phone Number *</label>
        <input type="tel" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
      </div>
      <div className="form-group">
        <label>Email Address *</label>
        <input type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
      </div>
      <div className="form-group">
        <label>Residential Address *</label>
        <textarea placeholder="Street address, locality" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} style={{ minHeight: 80 }} required />
      </div>
      <div className="form-group">
        <label>City / District</label>
        <input type="text" placeholder="Your city or district" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} />
      </div>
      <div className="form-group">
        <label>Skills / Areas of Interest</label>
        <input type="text" placeholder="e.g. Teaching, Healthcare, Photography..." value={form.skills} onChange={e => setForm(f => ({ ...f, skills: e.target.value }))} />
      </div>
    </div>
  )
}

function Step3({ form, photo }) {
  const fields = [
    { label: 'Name', value: form.name },
    { label: 'Age', value: form.age },
    { label: 'Phone', value: form.phone },
    { label: 'Email', value: form.email },
    { label: 'City', value: form.city },
    { label: 'Skills', value: form.skills },
  ]
  return (
    <div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 20 }}>
        Please review your details before submitting.
      </p>
      {photo && (
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 20, padding: '14px 18px', background: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
          <img src={photo} alt="Profile" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--accent)' }} />
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Photo uploaded ✓</span>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {fields.filter(f => f.value).map((f, i) => (
          <div key={i} style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 4 }}>{f.label}</div>
            <div style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>{f.value}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 20, padding: '14px 18px', borderRadius: 10, background: 'rgba(200,164,90,0.07)', border: '1px solid rgba(200,164,90,0.15)', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
        ✦ By submitting, you agree to volunteer in accordance with Sahasrajit Foundation's values and code of conduct.
      </div>
    </div>
  )
}