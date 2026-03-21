import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  collection, addDoc, getDocs, updateDoc, deleteDoc,
  doc, orderBy, query, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase'
import { eventsData as staticEvents } from '../data/content'
import {
  getAboutData, saveAboutData,
  getDonationSettings, saveDonationSettings,
  getTeamData, saveTeamMember, deleteTeamMember, seedTeamIfEmpty,
  getGalleryPhotos, addGalleryPhoto, deleteGalleryPhoto,
} from '../services/siteData'

const CLOUD_NAME    = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
const ADMIN_PASS    = import.meta.env.VITE_ADMIN_PASSWORD

async function uploadPhoto(file) {
  const fd = new FormData()
  fd.append('file', file)
  fd.append('upload_preset', UPLOAD_PRESET)
  fd.append('folder', 'sahasrajit-foundation')
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: 'POST', body: fd })
  const data = await res.json()
  if (data.secure_url) return data.secure_url
  throw new Error(data.error?.message || 'Upload failed')
}

async function seedEventsIfEmpty() {
  const snap = await getDocs(collection(db, 'events'))
  if (!snap.empty) return
  for (const e of staticEvents.past) {
    await addDoc(collection(db, 'events'), { ...e, type: 'past', photos: [], createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  }
  for (const e of staticEvents.upcoming) {
    await addDoc(collection(db, 'events'), { ...e, type: 'upcoming', photos: [], createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  }
}

// ── Login ────────────────────────────────────────────────────
export default function AdminPage() {
  const [authed, setAuthed] = useState(false)
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')

  const login = (e) => {
    e.preventDefault()
    if (pass === ADMIN_PASS) setAuthed(true)
    else setErr('Incorrect password.')
  }

  if (!authed) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, position: 'relative' }}>
      <div className="glass" style={{ padding: '48px 40px', maxWidth: 400, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>🔐</div>
        <h2 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.8rem', color: 'var(--text-primary)', marginBottom: 8 }}>Admin Access</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: 28 }}>Sahasrajit Foundation</p>
        <form onSubmit={login} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="Admin password" value={pass} onChange={e => { setPass(e.target.value); setErr('') }} required />
          </div>
          {err && <p style={{ color: '#f87171', fontSize: '0.82rem', background: 'rgba(248,113,113,0.08)', padding: '8px 14px', borderRadius: 8 }}>{err}</p>}
          <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>Enter Dashboard</button>
        </form>
        <Link to="/" style={{ display: 'block', marginTop: 20, fontSize: '0.82rem', color: 'var(--text-muted)' }}>← Back to Website</Link>
      </div>
    </div>
  )

  return <AdminDashboard />
}

// ── Dashboard ────────────────────────────────────────────────
const TABS = [
  { key: 'events',   icon: '📅', label: 'Events' },
  { key: 'about',    icon: '📖', label: 'About & Mission' },
  { key: 'stats',    icon: '📊', label: 'Impact Stats' },
  { key: 'team',     icon: '👥', label: 'Team Members' },
  { key: 'gallery',  icon: '🖼️', label: 'Gallery' },
  { key: 'donation', icon: '💰', label: 'Donation' },
]

function AdminDashboard() {
  const [tab, setTab] = useState('events')
  const [toast, setToast] = useState('')

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  return (
    <div style={{ minHeight: '100vh', paddingTop: '80px', paddingBottom: '60px', position: 'relative', zIndex: 1 }}>
      {toast && (
        <div style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 9999, background: 'rgba(110,231,183,0.15)', border: '1px solid rgba(110,231,183,0.3)', borderRadius: 10, padding: '12px 22px', color: '#6ee7b7', fontSize: '0.88rem', fontFamily: 'Jost', boxShadow: '0 8px 30px rgba(0,0,0,0.4)' }}>
          ✓ {toast}
        </div>
      )}

      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span className="section-label">Admin Panel</span>
            <h1 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.9rem', color: 'var(--text-primary)', marginTop: 6 }}>
              Website Management
            </h1>
          </div>
          <Link to="/" className="btn btn-secondary" style={{ fontSize: '0.85rem', textDecoration: 'none' }}>← View Website</Link>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32 }}>
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              padding: '9px 18px', borderRadius: 100, fontSize: '0.82rem',
              fontFamily: 'Jost', fontWeight: 500, cursor: 'pointer', border: 'none',
              background: tab === t.key ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
              color: tab === t.key ? '#07090f' : 'var(--text-secondary)',
              outline: '1px solid', outlineColor: tab === t.key ? 'transparent' : 'var(--glass-border)',
              transition: 'all 0.2s',
            }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {tab === 'events'   && <EventsTab showToast={showToast} />}
        {tab === 'about'    && <AboutTab showToast={showToast} />}
        {tab === 'stats'    && <StatsTab showToast={showToast} />}
        {tab === 'team'     && <TeamTab showToast={showToast} />}
        {tab === 'gallery'  && <GalleryTab showToast={showToast} />}
        {tab === 'donation' && <DonationTab showToast={showToast} />}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// TAB: EVENTS
// ─────────────────────────────────────────────────────────────
function EventsTab({ showToast }) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('list') // list | form
  const [editing, setEditing] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      await seedEventsIfEmpty()
      const q = query(collection(db, 'events'), orderBy('createdAt', 'desc'))
      const snap = await getDocs(q)
      setEvents(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this event?')) return
    await deleteDoc(doc(db, 'events', id))
    showToast('Event deleted')
    load()
  }

  const handleMovePast = async (id) => {
    await updateDoc(doc(db, 'events', id), { type: 'past', updatedAt: serverTimestamp() })
    showToast('Moved to Past ✓')
    load()
  }

  if (view === 'form') return (
    <EventForm
      editing={editing}
      onSaved={() => { load(); setView('list'); setEditing(null); showToast(editing ? 'Updated!' : 'Event added!') }}
      onCancel={() => { setView('list'); setEditing(null) }}
    />
  )

  const upcoming = events.filter(e => e.type === 'upcoming')
  const past = events.filter(e => e.type === 'past')

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <Stat label="Total" value={events.length} />
          <Stat label="Upcoming" value={upcoming.length} accent />
          <Stat label="Past" value={past.length} />
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setView('form') }} style={{ fontSize: '0.85rem' }}>+ Add Event</button>
      </div>

      {loading ? <Loader /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {upcoming.length > 0 && (
            <div>
              <SectionLabel text={`Upcoming (${upcoming.length})`} accent />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {upcoming.map(e => (
                  <EventRow key={e.id} event={e}
                    onEdit={() => { setEditing(e); setView('form') }}
                    onDelete={() => handleDelete(e.id)}
                    onMovePast={() => handleMovePast(e.id)}
                  />
                ))}
              </div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <SectionLabel text={`Past Events (${past.length})`} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {past.map(e => (
                  <EventRow key={e.id} event={e}
                    onEdit={() => { setEditing(e); setView('form') }}
                    onDelete={() => handleDelete(e.id)}
                  />
                ))}
              </div>
            </div>
          )}
          {events.length === 0 && <Empty text="No events yet." />}
        </div>
      )}
    </div>
  )
}

function EventRow({ event, onEdit, onDelete, onMovePast }) {
  return (
    <div className="glass" style={{ padding: '14px 18px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <div style={{ width: 48, height: 42, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
        {event.photos?.length > 0 ? <img src={event.photos[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '📷'}
      </div>
      <div style={{ flex: 1, minWidth: 160 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontFamily: 'Cormorant Garamond', fontSize: '1rem', color: 'var(--text-primary)' }}>{event.title}</span>
          <Badge text={event.type === 'upcoming' ? 'Upcoming' : 'Past'} accent={event.type === 'upcoming'} />
          {event.photos?.length > 0 && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>📸 {event.photos.length}</span>}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>📅 {event.date} · 📍 {event.location}</div>
      </div>
      <div style={{ display: 'flex', gap: 7, flexShrink: 0 }}>
        <ActionBtn label="✏️ Edit" onClick={onEdit} />
        {event.type === 'upcoming' && onMovePast && <ActionBtn label="✅ Past" onClick={onMovePast} accent />}
        <ActionBtn label="🗑️" onClick={onDelete} danger />
      </div>
    </div>
  )
}

function EventForm({ editing, onSaved, onCancel }) {
  const [form, setForm] = useState({
    title: editing?.title || '', date: editing?.date || '', location: editing?.location || '',
    description: editing?.description || '', fullDescription: editing?.fullDescription || '',
    type: editing?.type || 'upcoming', attendees: editing?.attendees || '', registration: editing?.registration || false,
  })
  const [photos, setPhotos] = useState(editing?.photos || [])
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const fileRef = useRef(null)

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (!files.length) return
    setUploading(true)
    for (const f of files) {
      try { setPhotos(p => [...p, '']); const url = await uploadPhoto(f); setPhotos(p => { const n = [...p]; n[n.lastIndexOf('')] = url; return n.filter(Boolean) }) }
      catch (er) { setErr(er.message) }
    }
    setUploading(false); e.target.value = ''
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.title || !form.date || !form.location) { setErr('Title, Date and Location required.'); return }
    setSaving(true); setErr('')
    const slug = editing?.slug || (form.title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').slice(0, 50) + '-' + Date.now().toString().slice(-5))
    const data = { ...form, photos, slug, updatedAt: serverTimestamp() }
    try {
      editing ? await updateDoc(doc(db, 'events', editing.id), data) : await addDoc(collection(db, 'events'), { ...data, createdAt: serverTimestamp() })
      onSaved()
    } catch (er) { setErr(er.message) }
    setSaving(false)
  }

  return (
    <div className="glass" style={{ padding: '32px 28px' }}>
      <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.4rem', color: 'var(--text-primary)', marginBottom: 24 }}>
        {editing ? `Editing: ${editing.title}` : 'Add New Event'}
      </h3>
      <form onSubmit={handleSave}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', gap: 10 }}>
            {['upcoming', 'past'].map(t => (
              <button key={t} type="button" onClick={() => setForm(f => ({ ...f, type: t }))} style={{ flex: 1, padding: '10px', borderRadius: 10, cursor: 'pointer', fontFamily: 'Jost', fontSize: '0.88rem', background: form.type === t ? 'rgba(200,164,90,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${form.type === t ? 'rgba(200,164,90,0.4)' : 'rgba(255,255,255,0.08)'}`, color: form.type === t ? 'var(--accent)' : 'var(--text-secondary)', transition: 'all 0.2s' }}>
                {t === 'upcoming' ? '🔮 Upcoming' : '📸 Past'}
              </button>
            ))}
          </div>
          <Field label="Event Title *" value={form.title} onChange={v => setForm(f => ({ ...f, title: v }))} placeholder="e.g. Foundation Day 2024" required />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field label="Date *" value={form.date} onChange={v => setForm(f => ({ ...f, date: v }))} placeholder="April 14, 2024" required />
            <Field label="Location *" value={form.location} onChange={v => setForm(f => ({ ...f, location: v }))} placeholder="Town Hall, City" required />
          </div>
          {form.type === 'past' && <Field label="Attendees" value={form.attendees} onChange={v => setForm(f => ({ ...f, attendees: v }))} placeholder="200+ people" />}
          {form.type === 'upcoming' && (
            <label style={{ display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <input type="checkbox" checked={form.registration} onChange={e => setForm(f => ({ ...f, registration: e.target.checked }))} style={{ accentColor: 'var(--accent)', width: 15, height: 15 }} />
              Registration Open
            </label>
          )}
          <Field label="Short Description *" value={form.description} onChange={v => setForm(f => ({ ...f, description: v }))} placeholder="Brief summary..." textarea required />
          <Field label="Full Description" value={form.fullDescription} onChange={v => setForm(f => ({ ...f, fullDescription: v }))} placeholder="Detailed description..." textarea />
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Photos</div>
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleUpload} style={{ display: 'none' }} />
            <button type="button" onClick={() => fileRef.current.click()} disabled={uploading} style={{ width: '100%', padding: '18px', borderRadius: 10, cursor: 'pointer', background: 'rgba(255,255,255,0.03)', border: '2px dashed rgba(200,164,90,0.3)', color: 'var(--text-secondary)', fontFamily: 'Jost', fontSize: '0.88rem' }}>
              {uploading ? '⏳ Uploading...' : '📸 Upload Photos (phone or laptop)'}
            </button>
            {photos.filter(Boolean).length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: 8, marginTop: 10 }}>
                {photos.filter(Boolean).map((url, i) => (
                  <div key={i} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
                    <img src={url} alt="" style={{ width: '100%', height: 78, objectFit: 'cover', display: 'block' }} />
                    <button type="button" onClick={() => setPhotos(p => p.filter((_, j) => j !== i))} style={{ position: 'absolute', top: 3, right: 3, width: 20, height: 20, borderRadius: '50%', background: 'rgba(248,113,113,0.9)', border: 'none', color: '#fff', fontSize: '0.65rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>
          {err && <ErrMsg msg={err} />}
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={onCancel} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving || uploading} style={{ flex: 2, justifyContent: 'center' }}>
              {saving ? 'Saving...' : editing ? '✓ Update' : '✓ Add Event'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// TAB: ABOUT & MISSION
// ─────────────────────────────────────────────────────────────
function AboutTab({ showToast }) {
  const [data, setData] = useState(null)
  const [saving, setSaving] = useState(false)
  const [missionInput, setMissionInput] = useState('')

  useEffect(() => {
    getAboutData().then(d => setData(d))
  }, [])

  const save = async () => {
    setSaving(true)
    await saveAboutData(data)
    setSaving(false)
    showToast('About section saved!')
  }

  const addMission = () => {
    if (!missionInput.trim()) return
    setData(d => ({ ...d, mission: [...(d.mission || []), missionInput.trim()] }))
    setMissionInput('')
  }

  const removeMission = (i) => setData(d => ({ ...d, mission: d.mission.filter((_, j) => j !== i) }))

  if (!data) return <Loader />

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="glass" style={{ padding: '28px 24px' }}>
        <SectionHeader title="About & Mission" subtitle="Edit the About section content shown on the website" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Field label="Founded Year" value={data.founded} onChange={v => setData(d => ({ ...d, founded: v }))} placeholder="2018" />
          <Field label="Purpose / Introduction" value={data.purpose} onChange={v => setData(d => ({ ...d, purpose: v }))} placeholder="NGO purpose..." textarea />
          <Field label="Our Story" value={data.story} onChange={v => setData(d => ({ ...d, story: v }))} placeholder="Founding story..." textarea long />
          <Field label="Our Vision" value={data.vision} onChange={v => setData(d => ({ ...d, vision: v }))} placeholder="Vision statement..." textarea />
        </div>
      </div>

      <div className="glass" style={{ padding: '28px 24px' }}>
        <SectionHeader title="Mission Points" subtitle="Add or remove mission items" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
          {(data.mission || []).map((m, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)' }}>
              <span style={{ color: 'var(--accent)', fontSize: '0.78rem', marginTop: 2, flexShrink: 0 }}>{String(i + 1).padStart(2, '0')}</span>
              <span style={{ flex: 1, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{m}</span>
              <button onClick={() => removeMission(i)} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.85rem', flexShrink: 0 }}>✕</button>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            type="text" value={missionInput}
            onChange={e => setMissionInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addMission())}
            placeholder="New mission point... (press Enter or click Add)"
            style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', borderRadius: 10, padding: '11px 16px', color: 'var(--text-primary)', fontFamily: 'Jost', fontSize: '0.9rem', outline: 'none' }}
          />
          <button className="btn btn-accent" onClick={addMission} style={{ padding: '10px 20px', fontSize: '0.85rem' }}>+ Add</button>
        </div>
      </div>

      <SaveBtn saving={saving} onClick={save} />
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// TAB: IMPACT STATS
// ─────────────────────────────────────────────────────────────
function StatsTab({ showToast }) {
  const [data, setData] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { getAboutData().then(d => setData(d)) }, [])

  const updateStat = (i, field, value) => {
    setData(d => {
      const stats = [...(d.stats || [])]
      stats[i] = { ...stats[i], [field]: value }
      return { ...d, stats }
    })
  }

  const addStat = () => setData(d => ({ ...d, stats: [...(d.stats || []), { value: '', label: '' }] }))
  const removeStat = (i) => setData(d => ({ ...d, stats: d.stats.filter((_, j) => j !== i) }))

  const save = async () => {
    setSaving(true)
    await saveAboutData(data)
    setSaving(false)
    showToast('Stats saved!')
  }

  if (!data) return <Loader />

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="glass" style={{ padding: '28px 24px' }}>
        <SectionHeader title="Impact Statistics" subtitle="These appear as the 4 stat boxes on the homepage" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14, marginBottom: 20 }}>
          {(data.stats || []).map((s, i) => (
            <div key={i} style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.07)', position: 'relative' }}>
              <button onClick={() => removeStat(i)} style={{ position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.8rem' }}>✕</button>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Value</div>
                  <input type="text" value={s.value} onChange={e => updateStat(i, 'value', e.target.value)} placeholder="5000+" style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: 8, padding: '8px 12px', color: 'var(--text-primary)', fontFamily: 'Cormorant Garamond', fontSize: '1.1rem', outline: 'none' }} />
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Label</div>
                  <input type="text" value={s.label} onChange={e => updateStat(i, 'label', e.target.value)} placeholder="Lives Impacted" style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: 8, padding: '8px 12px', color: 'var(--text-secondary)', fontFamily: 'Jost', fontSize: '0.82rem', outline: 'none' }} />
                </div>
              </div>
            </div>
          ))}
          <button onClick={addStat} style={{ padding: '20px', borderRadius: 12, cursor: 'pointer', background: 'rgba(200,164,90,0.05)', border: '2px dashed rgba(200,164,90,0.25)', color: 'var(--accent)', fontFamily: 'Jost', fontSize: '0.88rem', transition: 'all 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(200,164,90,0.5)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(200,164,90,0.25)'}>
            + Add Stat
          </button>
        </div>
      </div>
      <SaveBtn saving={saving} onClick={save} />
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// TAB: TEAM MEMBERS
// ─────────────────────────────────────────────────────────────
function TeamTab({ showToast }) {
  const [leadership, setLeadership] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [view, setView] = useState('list')

  const load = async () => {
    setLoading(true)
    try {
      await seedTeamIfEmpty()
      const data = await getTeamData()
      setLeadership(data.leadership || [])
      setMembers(data.members || [])
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Remove this member?')) return
    await deleteTeamMember(id)
    showToast('Member removed')
    load()
  }

  if (view === 'form') return (
    <MemberForm
      editing={editing}
      onSaved={() => { load(); setView('list'); setEditing(null); showToast(editing ? 'Member updated!' : 'Member added!') }}
      onCancel={() => { setView('list'); setEditing(null) }}
    />
  )

  if (loading) return <Loader />

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setView('form') }} style={{ fontSize: '0.85rem' }}>+ Add Member</button>
      </div>

      {leadership.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <SectionLabel text="Leadership" accent />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {leadership.map(m => (
              <MemberRow key={m.id} member={m}
                onEdit={() => { setEditing(m); setView('form') }}
                onDelete={() => handleDelete(m.id)}
              />
            ))}
          </div>
        </div>
      )}

      {members.length > 0 && (
        <div>
          <SectionLabel text="Core Members" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {members.map(m => (
              <MemberRow key={m.id} member={m}
                onEdit={() => { setEditing(m); setView('form') }}
                onDelete={() => handleDelete(m.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function MemberRow({ member, onEdit, onDelete }) {
  const initials = member.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '?'
  return (
    <div className="glass" style={{ padding: '14px 18px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <div style={{ width: 44, height: 44, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: 'rgba(200,164,90,0.1)', border: '1.5px solid rgba(200,164,90,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cormorant Garamond', fontSize: '1rem', color: 'var(--accent)' }}>
        {member.photo ? <img src={member.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
      </div>
      <div style={{ flex: 1, minWidth: 150 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontFamily: 'Cormorant Garamond', fontSize: '1rem', color: 'var(--text-primary)' }}>{member.name}</span>
          <Badge text={member.role} accent={member.isLeadership} />
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{member.bio?.slice(0, 60)}...</div>
      </div>
      <div style={{ display: 'flex', gap: 7 }}>
        <ActionBtn label="✏️ Edit" onClick={onEdit} />
        <ActionBtn label="🗑️" onClick={onDelete} danger />
      </div>
    </div>
  )
}

function MemberForm({ editing, onSaved, onCancel }) {
  const [form, setForm] = useState({
    name: editing?.name || '', role: editing?.role || '',
    bio: editing?.bio || '', isLeadership: editing?.isLeadership ?? false,
    order: editing?.order ?? 99, photo: editing?.photo || '',
    responsibilities: editing?.responsibilities || [],
  })
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [respInput, setRespInput] = useState('')
  const fileRef = useRef(null)

  const handlePhoto = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadPhoto(file)
      setForm(f => ({ ...f, photo: url }))
    } catch (er) { setErr(er.message) }
    setUploading(false)
  }

  const addResp = () => {
    if (!respInput.trim()) return
    setForm(f => ({ ...f, responsibilities: [...f.responsibilities, respInput.trim()] }))
    setRespInput('')
  }

  const save = async (e) => {
    e.preventDefault()
    if (!form.name || !form.role) { setErr('Name and Role required.'); return }
    setSaving(true); setErr('')
    try { await saveTeamMember(editing ? { ...form, id: editing.id } : form); onSaved() }
    catch (er) { setErr(er.message) }
    setSaving(false)
  }

  return (
    <div className="glass" style={{ padding: '32px 28px' }}>
      <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.4rem', color: 'var(--text-primary)', marginBottom: 24 }}>
        {editing ? `Editing: ${editing.name}` : 'Add New Member'}
      </h3>
      <form onSubmit={save}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Photo */}
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{ width: 70, height: 70, borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(200,164,90,0.3)', background: 'rgba(200,164,90,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, cursor: 'pointer' }} onClick={() => fileRef.current.click()}>
              {form.photo ? <img src={form.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: '1.8rem' }}>📷</span>}
            </div>
            <div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />
              <button type="button" className="btn btn-accent" onClick={() => fileRef.current.click()} disabled={uploading} style={{ fontSize: '0.8rem', padding: '8px 16px', marginBottom: 4 }}>
                {uploading ? 'Uploading...' : 'Upload Photo'}
              </button>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0 }}>JPG or PNG</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field label="Full Name *" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} placeholder="Ayan Das" required />
            <Field label="Role *" value={form.role} onChange={v => setForm(f => ({ ...f, role: v }))} placeholder="President" required />
          </div>

          <label style={{ display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.9rem', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.07)' }}>
            <input type="checkbox" checked={form.isLeadership} onChange={e => setForm(f => ({ ...f, isLeadership: e.target.checked }))} style={{ accentColor: 'var(--accent)', width: 15, height: 15 }} />
            Leadership member (shown on homepage)
          </label>

          <Field label="Display Order (lower = first)" value={String(form.order)} onChange={v => setForm(f => ({ ...f, order: parseInt(v) || 0 }))} placeholder="0" />
          <Field label="Bio" value={form.bio} onChange={v => setForm(f => ({ ...f, bio: v }))} placeholder="Short biography..." textarea />

          {/* Responsibilities */}
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Responsibilities</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
              {form.responsibilities.map((r, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '8px 12px', background: 'rgba(200,164,90,0.05)', borderRadius: 8, border: '1px solid rgba(200,164,90,0.1)' }}>
                  <span style={{ color: 'var(--accent)', fontSize: '0.8rem' }}>◆</span>
                  <span style={{ flex: 1, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{r}</span>
                  <button type="button" onClick={() => setForm(f => ({ ...f, responsibilities: f.responsibilities.filter((_, j) => j !== i) }))} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.8rem' }}>✕</button>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="text" value={respInput} onChange={e => setRespInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addResp())} placeholder="Add responsibility..." style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', borderRadius: 8, padding: '9px 14px', color: 'var(--text-primary)', fontFamily: 'Jost', fontSize: '0.88rem', outline: 'none' }} />
              <button type="button" className="btn btn-accent" onClick={addResp} style={{ padding: '8px 16px', fontSize: '0.82rem' }}>+ Add</button>
            </div>
          </div>

          {err && <ErrMsg msg={err} />}
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={onCancel} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving || uploading} style={{ flex: 2, justifyContent: 'center' }}>
              {saving ? 'Saving...' : editing ? '✓ Update' : '✓ Add Member'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// TAB: GALLERY
// ─────────────────────────────────────────────────────────────
function GalleryTab({ showToast }) {
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState({ title: '', category: 'Events', date: '' })
  const fileRef = useRef(null)

  const load = async () => {
    setLoading(true)
    const data = await getGalleryPhotos()
    setPhotos(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (!files.length) return
    if (!form.title.trim()) { alert('Please enter a title first.'); return }
    setUploading(true)
    for (const file of files) {
      try {
        const url = await uploadPhoto(file)
        await addGalleryPhoto({ url, title: form.title, category: form.category, date: form.date || new Date().getFullYear().toString() })
      } catch (er) { console.error(er) }
    }
    setUploading(false)
    setForm({ title: '', category: 'Events', date: '' })
    e.target.value = ''
    load()
    showToast('Photos added!')
  }

  const handleDelete = async (id) => {
    if (!confirm('Remove this photo?')) return
    await deleteGalleryPhoto(id)
    showToast('Photo removed')
    load()
  }

  const categories = ['Events', 'Work', 'Team']
  const past = photos.filter(p => p.category === 'Events' || p.category === 'Work')
  const team = photos.filter(p => p.category === 'Team')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Upload form */}
      <div className="glass" style={{ padding: '24px' }}>
        <SectionHeader title="Add Photos" subtitle="Upload photos from phone or laptop" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 14 }}>
          <Field label="Title" value={form.title} onChange={v => setForm(f => ({ ...f, title: v }))} placeholder="e.g. Holi Drive 2024" />
          <div className="form-group">
            <label>Category</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <Field label="Year / Date" value={form.date} onChange={v => setForm(f => ({ ...f, date: v }))} placeholder="2024" />
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleUpload} style={{ display: 'none' }} />
        <button onClick={() => { if (!form.title.trim()) { alert('Enter a title first!'); return } fileRef.current.click() }} disabled={uploading} style={{ width: '100%', padding: '18px', borderRadius: 10, cursor: 'pointer', background: 'rgba(255,255,255,0.03)', border: '2px dashed rgba(200,164,90,0.3)', color: 'var(--text-secondary)', fontFamily: 'Jost', fontSize: '0.9rem', transition: 'all 0.2s' }}
        onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(200,164,90,0.6)'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(200,164,90,0.3)'}>
          {uploading ? '⏳ Uploading...' : '📸 Click to Upload Photos'}
        </button>
      </div>

      {/* Photo grid */}
      {loading ? <Loader /> : (
        <div className="glass" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 16 }}>
            Total: {photos.length} photos
          </div>
          {photos.length === 0 ? <Empty text="No photos yet. Upload some!" /> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
              {photos.map(p => (
                <div key={p.id} style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
                  <img src={p.url} alt={p.title} style={{ width: '100%', height: 110, objectFit: 'cover', display: 'block' }} />
                  <div style={{ padding: '6px 8px', background: 'rgba(7,9,15,0.7)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</div>
                    <div style={{ fontSize: '0.66rem', color: 'var(--accent)' }}>{p.category}</div>
                  </div>
                  <button onClick={() => handleDelete(p.id)} style={{ position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: '50%', background: 'rgba(248,113,113,0.9)', border: 'none', color: '#fff', fontSize: '0.65rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// TAB: DONATION SETTINGS
// ─────────────────────────────────────────────────────────────
function DonationTab({ showToast }) {
  const [data, setData] = useState(null)
  const [saving, setSaving] = useState(false)
  const [newReason, setNewReason] = useState({ icon: '', amount: '', desc: '' })

  useEffect(() => { getDonationSettings().then(setData) }, [])

  const addReason = () => {
    if (!newReason.amount || !newReason.desc) return
    setData(d => ({ ...d, reasons: [...(d.reasons || []), { ...newReason, icon: newReason.icon || '💛' }] }))
    setNewReason({ icon: '', amount: '', desc: '' })
  }

  const removeReason = (i) => setData(d => ({ ...d, reasons: d.reasons.filter((_, j) => j !== i) }))

  const save = async () => {
    setSaving(true)
    await saveDonationSettings(data)
    setSaving(false)
    showToast('Donation settings saved!')
  }

  if (!data) return <Loader />

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="glass" style={{ padding: '28px 24px' }}>
        <SectionHeader title="UPI Payment" subtitle="Update the UPI ID for receiving donations" />
        <Field label="UPI ID" value={data.upiId} onChange={v => setData(d => ({ ...d, upiId: v }))} placeholder="yourname@upi" />
        <div style={{ marginTop: 12, padding: '12px 16px', borderRadius: 10, background: 'rgba(200,164,90,0.06)', border: '1px solid rgba(200,164,90,0.15)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          💡 This UPI ID is used to generate the QR code shown to donors.
        </div>
      </div>

      <div className="glass" style={{ padding: '28px 24px' }}>
        <SectionHeader title="Donation Impact Items" subtitle="These appear as the 'Why your donation matters' list" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
          {(data.reasons || []).map((r, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)' }}>
              <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>{r.icon}</span>
              <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.88rem', flexShrink: 0 }}>{r.amount}</span>
              <span style={{ flex: 1, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{r.desc}</span>
              <button onClick={() => removeReason(i)} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.85rem' }}>✕</button>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '60px 100px 1fr 80px', gap: 8, alignItems: 'end' }}>
          <Field label="Icon" value={newReason.icon} onChange={v => setNewReason(r => ({ ...r, icon: v }))} placeholder="📚" />
          <Field label="Amount" value={newReason.amount} onChange={v => setNewReason(r => ({ ...r, amount: v }))} placeholder="₹500" />
          <Field label="Description" value={newReason.desc} onChange={v => setNewReason(r => ({ ...r, desc: v }))} placeholder="Impact description..." />
          <button type="button" className="btn btn-accent" onClick={addReason} style={{ fontSize: '0.82rem', padding: '10px 14px' }}>+ Add</button>
        </div>
      </div>

      <SaveBtn saving={saving} onClick={save} />
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// SHARED UI COMPONENTS
// ─────────────────────────────────────────────────────────────
function Field({ label, value, onChange, placeholder, textarea, long, required }) {
  const style = { background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', borderRadius: 10, padding: '11px 16px', color: 'var(--text-primary)', fontFamily: 'Jost', fontSize: '0.9rem', outline: 'none', width: '100%', resize: textarea ? 'vertical' : undefined, minHeight: long ? 160 : textarea ? 90 : undefined }
  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      {textarea
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={style} required={required} />
        : <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={style} required={required} />
      }
    </div>
  )
}

function Stat({ label, value, accent }) {
  return (
    <div style={{ textAlign: 'center', padding: '10px 20px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.6rem', color: accent ? 'var(--accent)' : 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 3 }}>{label}</div>
    </div>
  )
}

function Badge({ text, accent }) {
  return (
    <span style={{ padding: '2px 10px', borderRadius: 100, fontSize: '0.66rem', fontWeight: 600, background: accent ? 'rgba(200,164,90,0.15)' : 'rgba(255,255,255,0.06)', border: `1px solid ${accent ? 'rgba(200,164,90,0.3)' : 'rgba(255,255,255,0.1)'}`, color: accent ? 'var(--accent)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
      {text}
    </span>
  )
}

function ActionBtn({ label, onClick, accent, danger }) {
  const bg = danger ? 'rgba(248,113,113,0.08)' : accent ? 'rgba(200,164,90,0.1)' : 'rgba(255,255,255,0.06)'
  const border = danger ? 'rgba(248,113,113,0.2)' : accent ? 'rgba(200,164,90,0.25)' : 'rgba(255,255,255,0.1)'
  const color = danger ? '#f87171' : accent ? 'var(--accent)' : 'var(--text-secondary)'
  return (
    <button onClick={onClick} style={{ padding: '7px 12px', borderRadius: 8, fontSize: '0.76rem', cursor: 'pointer', background: bg, border: `1px solid ${border}`, color, fontFamily: 'Jost', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>
      {label}
    </button>
  )
}

function SectionLabel({ text, accent }) {
  return (
    <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: accent ? 'var(--accent)' : 'var(--text-muted)', marginBottom: 14 }}>
      — {text} —
    </div>
  )
}

function SectionHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.3rem', color: 'var(--text-primary)', marginBottom: 4 }}>{title}</h3>
      {subtitle && <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>{subtitle}</p>}
    </div>
  )
}

function SaveBtn({ saving, onClick }) {
  return (
    <button className="btn btn-primary" onClick={onClick} disabled={saving} style={{ alignSelf: 'flex-start', fontSize: '0.9rem', padding: '12px 32px' }}>
      {saving ? 'Saving...' : '✓ Save Changes'}
    </button>
  )
}

function Loader() {
  return <div style={{ textAlign: 'center', padding: '50px', color: 'var(--text-muted)' }}>⏳ Loading...</div>
}

function Empty({ text }) {
  return <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px dashed rgba(255,255,255,0.08)' }}>{text}</div>
}

function ErrMsg({ msg }) {
  return <p style={{ color: '#f87171', fontSize: '0.84rem', padding: '10px 14px', background: 'rgba(248,113,113,0.08)', borderRadius: 8 }}>{msg}</p>
}