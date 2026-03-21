import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  collection, addDoc, getDocs, updateDoc, deleteDoc,
  doc, orderBy, query, where, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase'
import { eventsData as staticData } from '../data/content'

// ── Cloudinary config ──
const CLOUD_NAME = 'dkt1htkzt'
const UPLOAD_PRESET = 'sahasrajit_uploads'
const ADMIN_PASSWORD = 'sahasrajit2026A'

async function uploadToCloudinary(file) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', UPLOAD_PRESET)
  formData.append('folder', 'sahasrajit-foundation')
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST', body: formData
  })
  const data = await res.json()
  if (data.secure_url) return data.secure_url
  throw new Error(data.error?.message || 'Upload failed')
}

// ── Seed static events into Firestore (only once) ──
async function seedStaticEvents() {
  const snap = await getDocs(collection(db, 'events'))
  if (!snap.empty) return // already seeded

  // Seed past events
  for (const e of staticData.past) {
    await addDoc(collection(db, 'events'), {
      title: e.title,
      date: e.date,
      location: e.location,
      description: e.description,
      fullDescription: e.fullDescription || e.description,
      attendees: e.attendees || '',
      type: 'past',
      slug: e.slug,
      photos: [],
      registration: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }

  // Seed upcoming events
  for (const e of staticData.upcoming) {
    await addDoc(collection(db, 'events'), {
      title: e.title,
      date: e.date,
      location: e.location,
      description: e.description,
      fullDescription: e.description,
      attendees: '',
      type: 'upcoming',
      slug: e.slug,
      photos: [],
      registration: e.registration || false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }
}

// ── Login Screen ──
export default function AdminPage() {
  const [authed, setAuthed] = useState(false)
  const [passInput, setPassInput] = useState('')
  const [passError, setPassError] = useState('')

  const handleLogin = (e) => {
    e.preventDefault()
    if (passInput === ADMIN_PASSWORD) {
      setAuthed(true)
    } else {
      setPassError('Incorrect password. Try again.')
    }
  }

  if (!authed) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', position: 'relative', zIndex: 1,
      }}>
        <div className="glass" style={{ padding: '48px 40px', maxWidth: 400, width: '100%', textAlign: 'center' }}>
          <div style={{
            width: 60, height: 60, borderRadius: '50%', margin: '0 auto 20px',
            background: 'var(--accent-dim)', border: '1.5px solid rgba(200,164,90,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem',
          }}>🔐</div>
          <h2 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.8rem', color: 'var(--text-primary)', marginBottom: 8 }}>
            Admin Access
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: 28 }}>
            Sahasrajit Foundation — Admin Panel
          </p>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter admin password"
                value={passInput}
                onChange={e => { setPassInput(e.target.value); setPassError('') }}
                required
              />
            </div>
            {passError && (
              <p style={{ color: '#f87171', fontSize: '0.82rem', background: 'rgba(248,113,113,0.08)', padding: '8px 14px', borderRadius: 8 }}>
                {passError}
              </p>
            )}
            <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
              Enter Dashboard
            </button>
          </form>
          <Link to="/" style={{ display: 'block', marginTop: 20, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            ← Back to Website
          </Link>
        </div>
      </div>
    )
  }

  return <AdminDashboard />
}

// ── Main Dashboard ──
function AdminDashboard() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)
  const [activeTab, setActiveTab] = useState('list')
  const [editingEvent, setEditingEvent] = useState(null)
  const [toast, setToast] = useState('')

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const loadEvents = async () => {
    setLoading(true)
    try {
      const q = query(collection(db, 'events'), orderBy('createdAt', 'desc'))
      const snap = await getDocs(q)
      setEvents(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch (err) {
      showToast('Error loading events')
    }
    setLoading(false)
  }

  // Auto-seed on first load
  useEffect(() => {
    const init = async () => {
      setSeeding(true)
      try {
        await seedStaticEvents()
      } catch (e) {
        console.warn('Seed error:', e)
      }
      setSeeding(false)
      await loadEvents()
    }
    init()
  }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return
    await deleteDoc(doc(db, 'events', id))
    showToast('Event deleted')
    loadEvents()
  }

  const handleMoveToPast = async (id) => {
    await updateDoc(doc(db, 'events', id), { type: 'past', updatedAt: serverTimestamp() })
    showToast('Moved to Past Events ✓')
    loadEvents()
  }

  const upcoming = events.filter(e => e.type === 'upcoming')
  const past = events.filter(e => e.type === 'past')

  return (
    <div style={{ minHeight: '100vh', paddingTop: '80px', paddingBottom: '80px', position: 'relative', zIndex: 1 }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 32, right: 32, zIndex: 9999,
          background: 'rgba(110,231,183,0.15)', border: '1px solid rgba(110,231,183,0.3)',
          borderRadius: 10, padding: '12px 22px', color: '#6ee7b7',
          fontSize: '0.88rem', fontFamily: 'Jost', boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
        }}>
          ✓ {toast}
        </div>
      )}

      <div className="container">

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <span className="section-label">Admin Panel</span>
            <h1 style={{ fontFamily: 'Cormorant Garamond', fontSize: '2rem', color: 'var(--text-primary)', marginTop: 6 }}>
              Event Management
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-primary" onClick={() => { setEditingEvent(null); setActiveTab('add') }} style={{ fontSize: '0.85rem' }}>
              + Add New Event
            </button>
            <Link to="/" className="btn btn-secondary" style={{ fontSize: '0.85rem', textDecoration: 'none' }}>
              ← View Website
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 40 }}>
          {[
            { label: 'Total Events', value: events.length, icon: '📅' },
            { label: 'Upcoming', value: upcoming.length, icon: '🔮' },
            { label: 'Past Events', value: past.length, icon: '📸' },
          ].map((s, i) => (
            <div key={i} className="glass" style={{ padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'center' }}>
              <span style={{ fontSize: '1.8rem' }}>{s.icon}</span>
              <div>
                <div style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.8rem', color: 'var(--accent)', lineHeight: 1 }}>
                  {loading || seeding ? '...' : s.value}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 3 }}>
                  {s.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 32 }}>
          {[
            { key: 'list', label: '📋 All Events' },
            { key: 'add', label: editingEvent ? '✏️ Edit Event' : '➕ Add Event' },
          ].map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
              padding: '9px 22px', borderRadius: 100, fontSize: '0.85rem',
              fontFamily: 'Jost', fontWeight: 500, cursor: 'pointer', border: 'none',
              background: activeTab === t.key ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
              color: activeTab === t.key ? '#07090f' : 'var(--text-secondary)',
              outline: '1px solid', outlineColor: activeTab === t.key ? 'transparent' : 'var(--glass-border)',
              transition: 'all 0.2s',
            }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Seeding indicator */}
        {seeding && (
          <div style={{
            padding: '16px 24px', borderRadius: 12, marginBottom: 24,
            background: 'rgba(200,164,90,0.07)', border: '1px solid rgba(200,164,90,0.2)',
            color: 'var(--accent)', fontSize: '0.88rem', display: 'flex', gap: 10, alignItems: 'center',
          }}>
            <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⏳</span>
            Loading your existing events into admin...
          </div>
        )}

        {/* Content */}
        {activeTab === 'list' && (
          <EventList
            upcoming={upcoming}
            past={past}
            loading={loading || seeding}
            onDelete={handleDelete}
            onMoveToPast={handleMoveToPast}
            onEdit={(event) => { setEditingEvent(event); setActiveTab('add') }}
          />
        )}

        {activeTab === 'add' && (
          <EventForm
            editingEvent={editingEvent}
            onSaved={() => {
              loadEvents()
              setActiveTab('list')
              setEditingEvent(null)
              showToast(editingEvent ? 'Event updated!' : 'Event added!')
            }}
            onCancel={() => { setActiveTab('list'); setEditingEvent(null) }}
          />
        )}
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @media (max-width: 600px) {
          .container > div:nth-child(2) { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}

// ── Event List ──
function EventList({ upcoming, past, loading, onDelete, onMoveToPast, onEdit }) {
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}>⏳</div>
        Loading events...
      </div>
    )
  }

  if (upcoming.length === 0 && past.length === 0) {
    return (
      <div style={{
        textAlign: 'center', padding: '60px 24px',
        background: 'rgba(255,255,255,0.02)', borderRadius: 16,
        border: '1px dashed rgba(255,255,255,0.08)',
      }}>
        <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📭</div>
        <p style={{ color: 'var(--text-muted)' }}>No events yet. Click "Add New Event"!</p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      {upcoming.length > 0 && (
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 16 }}>
            — Upcoming Events ({upcoming.length}) —
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {upcoming.map(e => (
              <EventRow key={e.id} event={e} onDelete={onDelete} onMoveToPast={onMoveToPast} onEdit={onEdit} />
            ))}
          </div>
        </div>
      )}

      {past.length > 0 && (
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 16 }}>
            — Past Events ({past.length}) —
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {past.map(e => (
              <EventRow key={e.id} event={e} onDelete={onDelete} onEdit={onEdit} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function EventRow({ event, onDelete, onMoveToPast, onEdit }) {
  return (
    <div className="glass" style={{ padding: '16px 20px', display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>

      {/* Thumbnail */}
      <div style={{
        width: 54, height: 46, borderRadius: 8, overflow: 'hidden', flexShrink: 0,
        background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem',
      }}>
        {event.photos && event.photos.length > 0
          ? <img src={event.photos[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : '📷'
        }
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 180 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 3 }}>
          <h4 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.05rem', color: 'var(--text-primary)', fontWeight: 500 }}>
            {event.title}
          </h4>
          <span style={{
            padding: '2px 10px', borderRadius: 100, fontSize: '0.66rem', fontWeight: 600,
            background: event.type === 'upcoming' ? 'rgba(200,164,90,0.15)' : 'rgba(255,255,255,0.06)',
            border: `1px solid ${event.type === 'upcoming' ? 'rgba(200,164,90,0.3)' : 'rgba(255,255,255,0.1)'}`,
            color: event.type === 'upcoming' ? 'var(--accent)' : 'var(--text-muted)',
          }}>
            {event.type === 'upcoming' ? 'Upcoming' : 'Past'}
          </span>
          {event.photos && event.photos.length > 0 && (
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              📸 {event.photos.length} photo{event.photos.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          📅 {event.date} &nbsp;·&nbsp; 📍 {event.location}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>
        <button onClick={() => onEdit(event)} style={{
          padding: '7px 14px', borderRadius: 8, fontSize: '0.78rem', cursor: 'pointer',
          background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
          color: 'var(--text-secondary)', fontFamily: 'Jost', transition: 'all 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}>
          ✏️ Edit
        </button>

        {event.type === 'upcoming' && (
          <button onClick={() => onMoveToPast(event.id)} style={{
            padding: '7px 14px', borderRadius: 8, fontSize: '0.78rem', cursor: 'pointer',
            background: 'rgba(200,164,90,0.1)', border: '1px solid rgba(200,164,90,0.25)',
            color: 'var(--accent)', fontFamily: 'Jost', transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(200,164,90,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(200,164,90,0.1)'}>
            ✅ Mark as Past
          </button>
        )}

        <button onClick={() => onDelete(event.id)} style={{
          padding: '7px 14px', borderRadius: 8, fontSize: '0.78rem', cursor: 'pointer',
          background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)',
          color: '#f87171', fontFamily: 'Jost', transition: 'all 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,113,113,0.15)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(248,113,113,0.08)'}>
          🗑️ Delete
        </button>
      </div>
    </div>
  )
}

// ── Add / Edit Form ──
function EventForm({ editingEvent, onSaved, onCancel }) {
  const [form, setForm] = useState({
    title: editingEvent?.title || '',
    date: editingEvent?.date || '',
    location: editingEvent?.location || '',
    description: editingEvent?.description || '',
    fullDescription: editingEvent?.fullDescription || '',
    type: editingEvent?.type || 'upcoming',
    attendees: editingEvent?.attendees || '',
    registration: editingEvent?.registration || false,
  })
  const [photos, setPhotos] = useState(editingEvent?.photos || [])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef(null)

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (!files.length) return
    setUploading(true)
    const urls = []
    for (let i = 0; i < files.length; i++) {
      setUploadProgress(`Uploading ${i + 1} / ${files.length}...`)
      try {
        const url = await uploadToCloudinary(files[i])
        urls.push(url)
      } catch (err) {
        setError(`Photo ${i + 1} failed: ${err.message}`)
      }
    }
    setPhotos(prev => [...prev, ...urls])
    setUploading(false)
    setUploadProgress('')
    // Clear input so same file can be re-selected
    e.target.value = ''
  }

  const removePhoto = (index) => {
    setPhotos(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.date || !form.location) {
      setError('Title, Date and Location are required.')
      return
    }
    setSaving(true)
    setError('')

    const slug = editingEvent?.slug || (
      form.title.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .slice(0, 50) + '-' + Date.now().toString().slice(-5)
    )

    const data = { ...form, photos, slug, updatedAt: serverTimestamp() }

    try {
      if (editingEvent) {
        await updateDoc(doc(db, 'events', editingEvent.id), data)
      } else {
        await addDoc(collection(db, 'events'), { ...data, createdAt: serverTimestamp() })
      }
      onSaved()
    } catch (err) {
      setError('Save failed: ' + err.message)
    }
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="glass" style={{ padding: '36px 32px' }}>
        <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: 28 }}>
          {editingEvent ? `Editing: ${editingEvent.title}` : 'Add New Event'}
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Event Type */}
          <div className="form-group">
            <label>Event Type</label>
            <div style={{ display: 'flex', gap: 10 }}>
              {['upcoming', 'past'].map(t => (
                <button key={t} type="button" onClick={() => setForm(f => ({ ...f, type: t }))} style={{
                  flex: 1, padding: '11px', borderRadius: 10, cursor: 'pointer',
                  background: form.type === t ? 'rgba(200,164,90,0.15)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${form.type === t ? 'rgba(200,164,90,0.4)' : 'rgba(255,255,255,0.08)'}`,
                  color: form.type === t ? 'var(--accent)' : 'var(--text-secondary)',
                  fontFamily: 'Jost', fontWeight: 500, fontSize: '0.9rem', transition: 'all 0.2s',
                }}>
                  {t === 'upcoming' ? '🔮 Upcoming' : '📸 Past'}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div className="form-group">
            <label>Event Title *</label>
            <input type="text" placeholder="e.g. Annual Foundation Day 2024"
              value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          </div>

          {/* Date + Location */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label>Date *</label>
              <input type="text" placeholder="e.g. April 14, 2024"
                value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>Location *</label>
              <input type="text" placeholder="e.g. Town Hall, City"
                value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} required />
            </div>
          </div>

          {/* Attendees */}
          {form.type === 'past' && (
            <div className="form-group">
              <label>Attendees</label>
              <input type="text" placeholder="e.g. 200+ people"
                value={form.attendees} onChange={e => setForm(f => ({ ...f, attendees: e.target.value }))} />
            </div>
          )}

          {/* Registration toggle */}
          {form.type === 'upcoming' && (
            <div style={{
              display: 'flex', gap: 12, alignItems: 'center', padding: '12px 16px',
              borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
            }}>
              <input type="checkbox" id="reg" checked={form.registration}
                onChange={e => setForm(f => ({ ...f, registration: e.target.checked }))}
                style={{ width: 16, height: 16, accentColor: 'var(--accent)' }} />
              <label htmlFor="reg" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', cursor: 'pointer' }}>
                Registration Open (shows "Open" badge on card)
              </label>
            </div>
          )}

          {/* Short Description */}
          <div className="form-group">
            <label>Short Description *</label>
            <textarea placeholder="Brief summary shown on event cards..."
              value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              style={{ minHeight: 90 }} required />
          </div>

          {/* Full Description */}
          <div className="form-group">
            <label>Full Description (shown on detail page)</label>
            <textarea placeholder="Detailed description — what happened, who attended, impact..."
              value={form.fullDescription} onChange={e => setForm(f => ({ ...f, fullDescription: e.target.value }))}
              style={{ minHeight: 130 }} />
          </div>

          {/* Photo Upload */}
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12 }}>
              PHOTOS
            </div>

            <input ref={fileRef} type="file" accept="image/*" multiple onChange={handlePhotoUpload} style={{ display: 'none' }} />

            <button type="button" onClick={() => fileRef.current.click()} disabled={uploading} style={{
              width: '100%', padding: '20px', borderRadius: 12,
              cursor: uploading ? 'not-allowed' : 'pointer',
              background: 'rgba(255,255,255,0.03)', border: '2px dashed rgba(200,164,90,0.3)',
              color: 'var(--text-secondary)', fontFamily: 'Jost', fontSize: '0.9rem',
              transition: 'all 0.2s', marginBottom: 16,
            }}
            onMouseEnter={e => { if (!uploading) e.currentTarget.style.borderColor = 'rgba(200,164,90,0.6)' }}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(200,164,90,0.3)'}>
              {uploading ? `⏳ ${uploadProgress}` : '📸 Click to Upload Photos (multiple allowed — phone or laptop)'}
            </button>

            {/* Previews */}
            {photos.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 10 }}>
                {photos.map((url, i) => (
                  <div key={i} style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
                    <img src={url} alt="" style={{ width: '100%', height: 85, objectFit: 'cover', display: 'block' }} />
                    <button type="button" onClick={() => removePhoto(i)} style={{
                      position: 'absolute', top: 4, right: 4,
                      width: 22, height: 22, borderRadius: '50%',
                      background: 'rgba(248,113,113,0.9)', border: 'none',
                      color: '#fff', fontSize: '0.7rem', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <p style={{ color: '#f87171', fontSize: '0.85rem', padding: '10px 16px', background: 'rgba(248,113,113,0.08)', borderRadius: 8 }}>
              {error}
            </p>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onCancel} style={{ flex: 1, justifyContent: 'center' }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving || uploading} style={{ flex: 2, justifyContent: 'center' }}>
              {saving ? 'Saving...' : editingEvent ? '✓ Update Event' : '✓ Add Event'}
            </button>
          </div>

        </div>
      </div>

      <style>{`
        @media (max-width: 500px) {
          .glass > div > div:nth-child(5) { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </form>
  )
}