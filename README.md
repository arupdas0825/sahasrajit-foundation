# Sahasrajit Foundation — Official Website

> *Empowering Communities, Transforming Lives*

A full-featured, production-ready NGO website built with **Vite + React**, featuring a glassmorphism design aesthetic, Firebase-powered backend, Cloudinary media storage, and a complete Admin Panel for content management — all without writing a single line of backend code.

---

![Sahasrajit Foundation Website](./docs/screenshot.png)

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **Vite + React 18** | Frontend framework |
| **React Router DOM** | Multi-page navigation |
| **Firebase Firestore** | Real-time database for events |
| **Cloudinary** | Photo storage and media management |
| **EmailJS** | Donation receipts and contact emails |
| **qrcode.react** | UPI QR code generation for donations |
| **Custom CSS** | Glassmorphism design system |

---

## 📁 Project Structure

```
sahasrajit-foundation/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   │   └── ngo-hero.jpg
│   ├── components/
│   │   ├── Background.jsx
│   │   ├── Navbar.jsx
│   │   ├── Hero.jsx
│   │   ├── About.jsx
│   │   ├── Work.jsx
│   │   ├── Events.jsx
│   │   ├── Gallery.jsx
│   │   ├── Team.jsx
│   │   ├── Donation.jsx
│   │   ├── DonationModal.jsx
│   │   ├── Contact.jsx
│   │   ├── JoinModal.jsx
│   │   └── Footer.jsx
│   ├── pages/
│   │   ├── EventsPage.jsx
│   │   ├── EventDetailPage.jsx
│   │   ├── TeamPage.jsx
│   │   └── AdminPage.jsx
│   ├── data/
│   │   └── content.js
│   ├── firebase.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env                    # Secret keys — NOT on GitHub
├── .env.example            # Template for environment setup
├── .gitignore
├── index.html
├── vite.config.js
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18 or higher
- npm v9 or higher

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/sahasrajit-foundation.git

# 2. Navigate to project folder
cd sahasrajit-foundation

# 3. Install dependencies
npm install

# 4. Set up environment variables
cp .env.example .env
# Open .env and add your own keys

# 5. Start development server
npm run dev
```

Visit **http://localhost:5173** in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## ⚙️ Environment Variables

Create a `.env` file in the root folder:

```env
# Firebase
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Cloudinary
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset

# Admin
VITE_ADMIN_PASSWORD=your_secret_password
```

---

## ✅ Current Features

### 🏠 Homepage
- Scroll-animated hero — text moves left, image reveals from right with soft-edge fade and golden glow border
- Floating particle background animation
- Live statistics bar — Lives Impacted, Districts Covered, Years of Service, Volunteers
- Smooth glassmorphism section cards throughout

### 📖 About
- NGO purpose, founding story, vision and mission
- Numbered interactive mission cards

### 📋 Work
- Filterable activity timeline by category
- Categories — Education, Healthcare, Skill Development, Environment
- Impact metric per activity

### 📅 Events
- Homepage — 3 past event highlights + upcoming events
- **Events Page** (`/events`) — all past and upcoming events
- **Event Detail Page** (`/events/:slug`) — full description, attendee count, photo gallery with lightbox viewer

### 🖼️ Gallery
- Three tabs — Past, Present, Upcoming
- Auto-sliding highlight strip on homepage (continuous, cursor-free motion)

### 👥 Team
- Homepage shows leadership only — Ayan Das (President), Sumit Das (Secretary), Suvankar Das (Treasurer)
- Click any member card to view full bio and responsibilities
- **Team Page** (`/team`) — full leadership + core members grid

### 💰 Donation
- Hero "Donate Now" opens popup modal (no page scroll needed)
- Name + email collection, preset or custom amount
- Auto-generated UPI QR code
- Payment confirmation and receipt flow
- Full donation section also available via navbar

### 📬 Contact
- Email, phone, address, office hours
- Facebook and Instagram links
- Quick message form

### 🤝 Join With Us
- 3-step membership application form
- Photo upload, personal details, confirmation review

### 🔐 Admin Panel (`/admin`)
- Password-protected dashboard
- Add, edit, delete events from any device
- Upload multiple photos from phone or laptop
- Mark upcoming events as past after completion
- Auto-seeds default events on first login
- Real-time sync with the public website

### 🔒 Security
- All API keys in `.env` file — never committed to GitHub
- `.gitignore` configured to protect secrets
- Admin panel protected by environment-variable password

---

## 🔮 Future Implementation

### 🔑 Authentication Upgrade
- Firebase Authentication — Google Sign-In or Email/Password
- Role-based access — Super Admin vs Editor

### 📊 Full Admin Expansion
- Manage Work/Activity timeline from admin
- Edit About section content — story, mission, vision
- Manage team members — add, remove, edit with photos
- Gallery management directly from admin panel

### 💳 Payment Automation
- Razorpay or Stripe for automatic payment verification
- Auto-generated PDF receipts emailed to donors
- Donation history dashboard and reports

### 📧 Email Automation
- EmailJS for contact form delivery
- Automated welcome email for new member applications
- Event reminder emails for registered attendees

### 🗃️ Member Management
- Firestore collection for member applications
- Admin view to approve, reject, or manage members
- Member profile pages

### 🌍 Hosting & Deployment
- Deploy on **Vercel** or **Netlify** (free tier)
- Custom domain — e.g., `sahasrajitfoundation.org`
- Environment variables set via hosting dashboard

### 🌐 Bengali Language Support
- Language toggle for local community visitors

### ♿ Accessibility
- ARIA labels, keyboard navigation, screen reader support

---

## 👨‍💻 About This Project

> This is my first project of this kind — a complete, real-world NGO website built from scratch. The goal was to create something genuinely useful for a social organization, combining modern frontend development with practical cloud services, all without traditional server-side infrastructure.
>
> Every design and technical decision was made with the organization's non-technical volunteers in mind — especially the Admin Panel, which allows any team member to manage content from any phone or laptop without any coding knowledge.

---

## 📄 License

Built exclusively for **Sahasrajit Foundation**. All rights reserved.

---

## 🙏 Acknowledgements

- [Firebase](https://firebase.google.com) — Realtime database
- [Cloudinary](https://cloudinary.com) — Image hosting & management
- [Vite](https://vitejs.dev) — Lightning-fast build tool
- [React](https://react.dev) — UI framework
- [Google Fonts](https://fonts.google.com) — Cormorant Garamond & Jost
