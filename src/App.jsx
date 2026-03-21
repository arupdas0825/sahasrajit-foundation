import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Background from './components/Background'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Work from './components/Work'
import Events from './components/Events'
import Gallery from './components/Gallery'
import Team from './components/Team'
import Donation from './components/Donation'
import Contact from './components/Contact'
import JoinModal from './components/JoinModal'
import DonationModal from './components/DonationModal'
import Footer from './components/Footer'

import EventsPage from './pages/EventsPage'
import EventDetailPage from './pages/EventDetailPage'
import TeamPage from './pages/TeamPage'
import AdminPage from './pages/AdminPage'

function HomePage({ onJoinClick, onDonateModalOpen }) {
  return (
    <>
      <Hero onDonateClick={onDonateModalOpen} onJoinClick={onJoinClick} />
      <div className="divider" />
      <About />
      <div className="divider" />
      <Work />
      <div className="divider" />
      <Events />
      <div className="divider" />
      <Gallery />
      <div className="divider" />
      <Team />
      <div className="divider" />
      <Donation />
      <div className="divider" />
      <Contact />
    </>
  )
}

export default function App() {
  const [joinOpen, setJoinOpen] = useState(false)
  const [donateOpen, setDonateOpen] = useState(false)

  return (
    <BrowserRouter>
      <Background />
      <Navbar onJoinClick={() => setJoinOpen(true)} />

      <main>
        <Routes>
          <Route path="/" element={
            <HomePage
              onJoinClick={() => setJoinOpen(true)}
              onDonateModalOpen={() => setDonateOpen(true)}
            />
          } />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:slug" element={<EventDetailPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>

      <Footer />

      {joinOpen && <JoinModal onClose={() => setJoinOpen(false)} />}
      {donateOpen && <DonationModal onClose={() => setDonateOpen(false)} />}
    </BrowserRouter>
  )
}