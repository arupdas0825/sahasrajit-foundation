// ============================================================
// siteData.js — Firebase read/write for all site content
// ============================================================
import {
  collection, doc, getDoc, getDocs, setDoc, addDoc,
  updateDoc, deleteDoc, orderBy, query, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase'
import { aboutData, teamData, galleryData, siteConfig } from '../data/content'

// ── ABOUT / MISSION / VISION / STATS ────────────────────────
export async function getAboutData() {
  try {
    const snap = await getDoc(doc(db, 'site_config', 'about'))
    if (snap.exists()) return snap.data()
  } catch {}
  // fallback to static
  return {
    purpose: aboutData.purpose,
    story: aboutData.story,
    vision: aboutData.vision,
    mission: aboutData.mission,
    stats: aboutData.stats,
    founded: aboutData.founded,
  }
}

export async function saveAboutData(data) {
  await setDoc(doc(db, 'site_config', 'about'), {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

// ── DONATION SETTINGS ────────────────────────────────────────
export async function getDonationSettings() {
  try {
    const snap = await getDoc(doc(db, 'site_config', 'donation'))
    if (snap.exists()) return snap.data()
  } catch {}
  return {
    upiId: siteConfig.upiId,
    reasons: [
      { icon: '📚', amount: '₹100', desc: 'Provides stationery for one child for a month' },
      { icon: '💊', amount: '₹500', desc: 'Covers medicines for one family at a health camp' },
      { icon: '🌱', amount: '₹1000', desc: 'Plants 20 saplings in rural areas' },
      { icon: '🎓', amount: '₹2500', desc: 'Sponsors one youth vocational training session' },
    ],
  }
}

export async function saveDonationSettings(data) {
  await setDoc(doc(db, 'site_config', 'donation'), {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

// ── TEAM ─────────────────────────────────────────────────────
export async function getTeamData() {
  try {
    const snap = await getDocs(query(collection(db, 'team'), orderBy('order', 'asc')))
    if (!snap.empty) {
      const members = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      return {
        leadership: members.filter(m => m.isLeadership),
        members: members.filter(m => !m.isLeadership),
      }
    }
  } catch {}
  return teamData
}

export async function saveTeamMember(member) {
  if (member.id) {
    const { id, ...data } = member
    await updateDoc(doc(db, 'team', id), { ...data, updatedAt: serverTimestamp() })
  } else {
    await addDoc(collection(db, 'team'), { ...member, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  }
}

export async function deleteTeamMember(id) {
  await deleteDoc(doc(db, 'team', id))
}

export async function seedTeamIfEmpty() {
  const snap = await getDocs(collection(db, 'team'))
  if (!snap.empty) return
  const allMembers = [
    ...teamData.leadership.map((m, i) => ({ ...m, isLeadership: true, order: i, photo: m.photo || null })),
    ...teamData.members.map((m, i) => ({ ...m, isLeadership: false, order: i + 10, photo: m.photo || null })),
  ]
  for (const m of allMembers) {
    const { id: _id, ...data } = m
    await addDoc(collection(db, 'team'), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  }
}

// ── GALLERY ──────────────────────────────────────────────────
export async function getGalleryPhotos() {
  try {
    const snap = await getDocs(query(collection(db, 'gallery'), orderBy('createdAt', 'desc')))
    if (!snap.empty) return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  } catch {}
  return []
}

export async function addGalleryPhoto(photo) {
  await addDoc(collection(db, 'gallery'), { ...photo, createdAt: serverTimestamp() })
}

export async function deleteGalleryPhoto(id) {
  await deleteDoc(doc(db, 'gallery', id))
}