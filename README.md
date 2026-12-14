# SkillSwap — Peer Skill Exchange & Time-Credit Platform

SkillSwap is a responsive, client-side web application where campus students teach what they know, learn what they need, and pay each other in **Time Credits** instead of money.

Built strictly according to the challenge requirements with **zero login barriers**, **client-side LocalStorage persistence**, and **100% ledger-reconciled credit integrity**.

---

## 🚀 Live Demo & Deployment Guide

- **Live Public URL**: Deploys instantly to [Vercel](https://vercel.com), [Netlify](https://netlify.com), or [GitHub Pages](https://pages.github.com) without any backend server.
- **Roll Number Display**: The candidate's Roll Number is clearly displayed in the persistent header banner and footer (with one-click click-to-edit support).

### Local Development
```bash
# 1. Clone repository & install dependencies
git clone <repo-url>
cd SkillSwap
npm install

# 2. Run local development server
npm run dev

# 3. Build production bundle
npm run build
```

---

## 📦 The 5 Core Modules Built

### 1. Global Member Switcher & State Engine
- **Pre-made Demo Members**: Sarah Chen (Frontend/UI), Alex Rivera (Python/ML), Priya Patel (Algorithms/Systems), Marcus Vance (Audio/Music).
- Toggle between members anytime from the top navigation dropdown to test both sides of a session (Learner vs Mentor).
- **Credit Integrity**: Every new member receives **10 credits**.
- **Data Persistence**: All bookings, ledger entries, wallet balances, ratings, and custom skill offers survive page refreshes via `localStorage`.
- Includes a **"Reset Demo"** button to restore starting state at any point.

### 2. Module A: Skill Marketplace
- **13+ Seeded Skill Offers** across 6 categories (Programming, Design, Languages, Music, Academic, Marketing) and 3 difficulty levels (Beginner, Intermediate, Advanced).
- Real-time **Search** (by title, description, or mentor name), **Category Filter**, **Level Filter**, and **Sorting** (by rating, credit cost low-to-high, credit cost high-to-low, or popularity) all working simultaneously.
- Offers with no available slots dynamically display **"Fully Booked"** and cannot be booked.
- **Self-Booking Guard**: If a user is the mentor of an offer, booking is blocked and labeled *"Your Offer"*.

### 3. Module B: Credit Wallet & Audit Ledger
- Real-time credit balance display for the active demo member.
- **Complete Transaction Ledger**: Records every `BOOKING` (debit), `REFUND` (credit), and `EARNING` (credit) with date/time, amount, and related session.
- **100% Reconciliation Verification**: Real-time audit check confirming `Balance = 10 Starting Credits + sum(Ledger Entries)`.
- **CSV Export**: One-click download of the user's complete audit trail as a `.csv` spreadsheet.

### 4. Module C: Session Booking Engine
- Offers feature time slots across the next 7 days (1 learner per slot).
- Deducts credits immediately upon confirmation and logs an immutable ledger entry.
- Generates a unique reference ID (e.g., `BK-948210`).
- **Enforces All 5 Strict Booking Blocks with clear messages**:
  1. *Insufficient credits* (balance < credit cost).
  2. *Slot unavailable* (slot already booked or in the past).
  3. *Booking limit reached* (learner already holds 3 active bookings).
  4. *Time conflict* (learner has another session overlapping this exact time window).
  5. *Self-booking blocked* (learner trying to book their own offer).

### 5. Module D: My Sessions (Learner View)
- Lists the learner's sessions with Booking ID, Skill, Mentor, Time, Credits, and Status (`Booked`, `Completed`, `Cancelled`).
- **The 2-Hour Cancellation Rule**:
  - $\ge 2$ hours before session start: **100% full refund** + slot reopens + ledger refund entry.
  - $< 2$ hours before session start: **50% refund (rounded down)** via `Math.floor(credits * 0.5)` + slot reopens + ledger refund entry.
  - Completed or already-cancelled sessions cannot be cancelled.
- **One-Time Review & Rating**:
  - Once a session is `Completed`, the learner can submit a 1 to 5 star rating.
  - The rating locks after submission and immediately updates the mentor offer's cumulative average rating.

### 6. Module E: Mentor Desk
- **Create Offer Form**: Mentors can publish new offers with title, category, level, duration (30/60 min), credit cost (1–5), and availability slots. Validates and rejects empty or invalid entries.
- **Learner Bookings View**: Shows all bookings made on the mentor's offers, **sorted chronologically by start time**.
- **Mark as Completed**: Mentors can complete a session **only after its start time**.
- On completion, session credits are transferred directly to the mentor's wallet and logged in the ledger as an `EARNING`. Cancelled sessions cannot be completed.

---

## ⚡ Super-Evaluator Features: Simulated Clock & Self-Test Matrix

1. **Simulated Clock Bar**:
   - Located directly below the navbar. Allows you to fast-forward system time by `+1 Hour`, `+3 Hours`, or `+1 Day`, or reset to real time.
   - Enables instant evaluation of:
     - The **2-hour cancellation rule** (transitioning from $\ge 2$ hours full refund to $< 2$ hours partial refund).
     - The **mentor completion rule** (which requires `currentTime >= sessionStartTime`).
2. **Built-in Self-Test Checklist**:
   - Click **"Verify 14 Evaluation Scenarios"** in the top navigation to view the complete self-test table from Page 4 of the problem statement with step-by-step reproduction instructions.

---

## 🛠️ Technology Stack
- **Framework**: React 18 + TypeScript + Vite 6
- **Styling**: Tailwind CSS with custom responsive components
- **Icons**: Lucide React
- **Persistence**: Browser `localStorage` (Zero backend needed, 100% offline-first)
