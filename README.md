# T Brass Key — Luxury Hotel Platform

Real codebase for T Brass Key Luxury Hotel & Suites (Port Harcourt), built in phases.

## Permanent per-door QR codes

Setup (one more migration on top of the Phase 3 one above):
```bash
cd backend
npx prisma migrate dev --name physical_rooms
npm run start:dev
```

**Why this exists:** the original Phase 3 build gave each *booking* its own
QR/link. That's fine for testing, but doesn't match how a real hotel works —
you want to print one QR per physical door, once, and never touch it again.

**How to set it up:** go to `/admin/rooms`, edit a room type (e.g. "Classic
Room"), and scroll to the new "Physical rooms (doors)" section. Add a door —
e.g. number `101` — and it immediately shows a QR code you can print and
stick on that door. Add as many doors as that room type actually has (10
Classic Rooms → 10 doors, 10 QR codes).

**Checking a guest in now asks which door:** on `/admin/dashboard`, the
"checked in" action is now a small picker — it only offers doors belonging to
that booking's room type that aren't already occupied by another checked-in
guest. Once confirmed, that guest's ordering/requests are tied to that
specific door for the rest of their stay.

Scanning a door's QR (`/room/[physicalRoomId]`) always resolves to *whoever
is currently checked in there* — if the room's empty right now, guests see a
friendly "not currently occupied" message instead of an error. The old
per-booking link (`/guest/[bookingId]`) still works too, mainly useful for
staff testing without needing a physical door set up.

## Phase 3 — Guest QR portal & operations

Setup (run after pulling this update, same database as before — no new DB needed):
```bash
cd backend
npx prisma migrate dev --name phase3_menu_orders_requests
npx prisma db seed     # adds starter menu items; rooms are untouched, already seeded
npm run start:dev
```
Frontend needs `npm install` (no new deps this pass) and `npm run dev` as usual.

**How it works:** each *checked-in booking* gets its own guest portal at
`/guest/[bookingId]` — no login, the unguessable booking ID acts as the
guest's credential for their stay. On `/admin/dashboard`, any `CHECKED_IN`
booking now shows a QR code + link in a new "Guest portal" column — that's
what you'd print/display in the actual room. Scanning it (or opening the
link) lets the guest order from the menu and request housekeeping/laundry/
taxi/etc. Orders go straight to `/admin/kitchen` (Pending → Accepted →
Preparing → Ready → Delivered); service requests go to `/admin/requests`
(Pending → Acknowledged → Done). Both pages poll every ~8 seconds — not
instant real-time (that needs WebSocket infrastructure, a bigger lift I'm
flagging rather than skipping silently), but close enough for kitchen/ops use.

Only **delivered** orders count toward the guest's bill — anything still in
the kitchen queue doesn't get charged yet. The guest portal shows their own
running total (room charge + delivered orders) live.

Manage the menu at `/admin/rooms` → `/admin/menu` (add items, toggle on/off menu).

**What this doesn't do yet:** the QR code image is generated via a free public
API (`api.qrserver.com`) rather than a self-hosted library — fine for testing,
but worth knowing it's an external dependency if that image ever needs to load
offline or that service changes. Also, this is still single-tenant — every
model here assumes one hotel (T Brass Key), matching the Phase 1-3-first
decision from earlier; Phase 4 multi-tenancy would mean adding a `hotelId` to
all of this later.

## What's here (Phase 1 complete, Phase 2 scaffolded)

- `frontend/` — Next.js 15 + TypeScript + Tailwind + Framer Motion + Lenis smooth scroll.
  Phase 1 landing page is fully built: hero, rooms, amenities, testimonials, location, footer.
  Design: near-black background, ivory text, muted **brass** accent — a literal nod to
  "Brass Key". Signature element: a thin brass line at the top of the page that fills
  as you scroll, like a key sliding into a lock.
- `backend/` — NestJS + Prisma (PostgreSQL). Phase 2 scaffolding: Rooms, Bookings
  (with double-booking prevention), Payments (Paystack init + webhook stub).

## Running it locally

You'll need Node 18+, and Postgres for the backend.

```bash
# Frontend
cd frontend
npm install
cp .env.example .env.local   # sets NEXT_PUBLIC_API_URL for the booking form to call
npm run dev        # http://localhost:3000

# Backend (separate terminal)
cd backend
npm install
cp .env.example .env   # fill in DATABASE_URL, and set ADMIN_PASSWORD + JWT_SECRET to real values
npx prisma migrate dev --name init
npx prisma db seed     # creates the 3 real rooms so booking has something to book
npm run start:dev      # http://localhost:4000
```

## Admin portal

Go to `http://localhost:3000/admin` (redirects to `/admin/login`) and sign in
with whatever you set as `ADMIN_PASSWORD` in `backend/.env`. That calls
`POST /auth/login`, which returns a signed JWT (valid 12 hours) if the password
matches. The frontend stores it in localStorage and sends it back as
`Authorization: Bearer <token>` on every staff request. Once logged in you land
on `/admin/dashboard`, which lists every booking (guest name/email/phone, room
photo, dates, total, status) with buttons to move each one forward (Confirmed →
Checked in → Checked out) or cancel it. `/admin/rooms` manages rooms (create,
edit, images, video, visibility, and a separate "available for booking" toggle
for maintenance/closures). `/admin/analytics` shows revenue, occupancy, top
rooms, and a monthly trend.

## After pulling this update — one required step

The `Room` model gained two fields (`videoUrl`, `available`). Run this once in
`backend/` before starting it:

```
npx prisma migrate dev --name add-room-video-and-availability
```

## What changed in this pass

- **Public site is one scrolling page again** (Home → Rooms → Dining →
  Amenities → Testimonials → Location), not separate routes — better fit for a
  single luxury property. Nav links scroll to sections (`/#rooms`, etc.) instead
  of navigating. `/rooms/[slug]` is still its own page (it has to be, for booking).
- **Room cards on the public site now pull live data from the backend**
  instead of the old hardcoded list — anything you add/edit/hide in
  `/admin/rooms` actually shows up now.
- **Prices removed from the public room cards** — still shown on each room's
  own detail/booking page, since that's needed to actually reserve.
- **Rooms can have real images and a video** (paste hosted URLs in
  `/admin/rooms` — there's no file upload/Cloudinary integration yet, so images
  need to already be hosted somewhere).
- **A room can be "visible" but marked "unavailable"** (e.g. under
  maintenance) — this is enforced on the backend too, not just cosmetic; the
  booking endpoint rejects reservations against an unavailable room.
- **Guests now hit a quick "register" step (email + phone) before the booking
  form appears** on a room's page. This is separate from admin auth — it's
  just a lead-capture gate; the email/phone collected feeds directly into the
  same guest-checkout flow as before, which is why it already shows up in the
  admin dashboard's guest column.

This is currently **one shared staff password**, not individual staff accounts
— fine for a small team getting started, but before onboarding multiple staff
with different permission levels, this should become real per-user accounts
with hashed passwords (this is exactly what Phase 3 auth will replace it with).

## What's real vs. placeholder right now

- All hotel copy (name, address, phone, 4.4★/12 reviews) is the real listing data —
  not filler.
- `hero.mp4`, `hero-poster.jpg` are **not included** — drop in real video and it'll
  be picked up. `exterior.png` is a real (but low-resolution, 351×160) photo of the
  hotel — swap in a high-res version when you have one.
- **Booking works end-to-end**: `/rooms/[slug]` fetches the real room from the
  database, and the form on that page creates a real `Booking` row via the backend
  (guest checkout — no login required, just name/email/phone). It correctly blocks
  double-booked dates. It lands as `PENDING` — no payment step is wired up yet.
- **Admin portal works**: staff can log in with a JWT-backed session and see/update
  every booking (see above).
- Guest auth (an actual login/account page for guests, as opposed to the admin
  login) is **not built yet**.

## Deploying the database on Railway

Railway gives you a managed Postgres instance and can host the NestJS backend
in the same project.

1. **Create a project.** At railway.app → New Project → *Provision PostgreSQL*.
   Railway spins up the database and shows you a `DATABASE_URL` under the
   Postgres service's **Variables** tab — copy it.
2. **Add the backend as a second service** in the same project: New Service →
   *Deploy from GitHub repo* (push this `backend/` folder to its own repo
   first, or deploy the monorepo and set the service's *Root Directory* to
   `backend`).
3. **Set the backend service's environment variables:**
   - `DATABASE_URL` — either paste the value from step 1, or better, reference
     it directly: `${{Postgres.DATABASE_URL}}` (Railway resolves this to the
     live connection string, so it stays in sync if the DB ever moves).
   - `PAYSTACK_SECRET_KEY`, `STRIPE_SECRET_KEY`, `WHATSAPP_BUSINESS_TOKEN` —
     your real keys when you have them; leave blank for now.
   - `PORT` — Railway sets this automatically; you don't need to.
4. **Build/start commands are already configured** in `backend/railway.json`:
   Railway installs deps (`postinstall` runs `prisma generate` automatically),
   then on start it runs `prisma migrate deploy` — applying your schema to the
   fresh database — before booting the server. No manual migration step needed
   after the first deploy.
5. **Point the frontend at it.** Once deployed, Railway gives the backend a
   public URL (e.g. `https://t-brass-key-backend.up.railway.app`). Add that as
   `NEXT_PUBLIC_API_URL` in the frontend's environment (on Vercel, or a local
   `.env.local`) so the Next.js app calls the live API instead of localhost.

Local development still works exactly as described above — Railway is only
needed once you want the database reachable outside your machine (e.g. for a
deployed frontend, or to let a teammate hit the same data).

## Roadmap

1. **Phase 1 — Landing (done).** Swap in real photography/video.
2. **Phase 2 — Booking engine (core flow done).** Guests can pick dates and submit
   a booking against a real room with live availability checking. Still missing:
   actual Paystack/Stripe checkout wired to the form (right now bookings land as
   `PENDING` with no payment step), and WhatsApp/email confirmation on success.
3. **Phase 3 — Auth.** Add real login/password (the `User` model already supports
   this — guest bookings upsert a passwordless user by email that a real signup
   could later attach a password to), a `/account` page with booking history.
4. **Phase 4 — Admin dashboard (core done).** Staff can log in at `/admin` with a
   shared password and see/update every booking. Still missing: a room manager
   (create/edit rooms from the UI instead of the seed script), revenue charts,
   and — eventually — individual staff accounts instead of one shared password.

## Before this touches production

- Replace the shared `ADMIN_PASSWORD` with real per-user staff accounts and
  hashed passwords once there's more than one staff member using this.
- Verify Paystack webhook signatures and re-check the transaction against
  Paystack's API before confirming a booking — never trust the webhook body alone.
- Add rate limiting and input validation (`class-validator` is already a dependency).
