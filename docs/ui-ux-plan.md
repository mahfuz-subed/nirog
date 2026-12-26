# UI/UX Plan — Nirog (v1)

> **Status: Created by OP-004 (2026-12-17).** Governing rules: `../AGENTS.md`.
> Requirements: `PRD.md` FR-08…FR-16 (public), FR-17…FR-35 (roles).
> Boundaries: ADR-001 (two packages), ADR-003 (BetterAuth on Express).
> This is a UI plan, not endpoint detail (see `api-specification.md`, planned).
> Implemented: Navbar/Footer (OP-008), Hero (OP-009). The hero photo comes from
> `images.unsplash.com`, allow-listed in `client/next.config.ts`.

## 1. Sitemap and page inventory

### Public
| Route | Page | Requirement |
| --- | --- | --- |
| `/` | Home: hero search, featured specialists, departments, how it works, metrics, testimonials | FR-10…FR-13 |
| `/doctors` | All Specialists: search, filters, sort, pagination, booking links | FR-14, FR-43 |
| `/doctors/[id]` | Specialist detail: profile, licence, fee, slots, Book button | FR-14, FR-24 |
| `/departments` | Clinics & Departments catalog loaded from `GET /api/departments` (`DEPT-PUBLIC-CATALOG`) | FR-12, FR-32 |
| `/#how-it-works` | Navbar link to the home section (no separate page — owner decision 2026-12-20) | FR-08, FR-13 |
| `/ai-assistant` | Composer-first AI chat interface + quiet disclaimer on the fixed Nirog ambient surface (`UI-CHAT-FOCUS`) | FR-39…FR-41 |
| `/about` | Vision, mission, advisory team, partners, standards | FR-15 |
| `/contact` | Contact form, hotlines, emergency number, map, ticket submit | FR-16 |

### Authentication
| Route | Page |
| --- | --- |
| `/login` | Email + password, Google option (UD-07), link to register |
| `/register` | Patient/Doctor toggle with distinct fields: basics + optional photo for patients; doctor adds department, location, clinic, fee, qualification, BMDC number (`AUTH-REGISTER-ROLE-FORMS`) |

### Patient (`/dashboard/patient`)
| Route | Page | Requirement |
| --- | --- | --- |
| `/dashboard/patient` | Overview: next appointment, quick actions | FR-18 |
| `/dashboard/patient/appointments` | Upcoming/completed with status badges, Cancel | FR-18, FR-20 |
| `/dashboard/patient/payments` | Payment history + receipt download | FR-19 |
| `/dashboard/patient/profile` | Personal info, bio, phone, avatar (ImgBB) | FR-21 |

### Operator (`/dashboard/operator`)
| Route | Page | Requirement |
| --- | --- | --- |
| `/dashboard/operator` | Overview: today's queue, earnings snapshot | FR-23 |
| `/dashboard/operator/slots` | Create/edit/remove slots, week view | FR-24, FR-25 |
| `/dashboard/operator/patients` | Patient queue, history, attendance, status, prescription, notes | FR-26…FR-28 |
| `/dashboard/operator/analytics` | Appointments, revenue, ratings | FR-29, FR-42 |
| `/dashboard/operator/profile` | Professional profile, licence document | FR-23 |

### Admin (`/dashboard/admin`)
| Route | Page | Requirement |
| --- | --- | --- |
| `/dashboard/admin` | Overview metrics | FR-33 |
| `/dashboard/admin/doctors` | Verification queue: documents, approve/reject, badge, suspend | FR-30, FR-31 |
| `/dashboard/admin/departments` | Category management | FR-32 |
| `/dashboard/admin/bookings` | All bookings | FR-35 |
| `/dashboard/admin/transactions` | Transaction audit | FR-34 |
| `/dashboard/admin/users` | Role management | FR-31 |
| `/dashboard/admin/analytics` | Platform-wide revenue/users/top specialties | FR-33 |

### Payment callbacks (client redirect targets)
`/payment/success`, `/payment/fail`, `/payment/cancel` — read result, show toast,
link back to appointments (FR-37).

## 2. Navigation

### Navbar
- **Brand:** Nirog wordmark with heart-pulse icon mark (owner reversal, `UI-BRAND-ICON`), links to `/`.
- **Links:** Home, Find Specialists, Clinics & Departments, How It Works, AI Health Assistant.
- **Transparent treatment (`UI-NAVBAR-TRANSPARENT`):** fully transparent with no
  border over the home hero at the top of `/` — white wordmark/links, a subtle
  translucent active chip, plain-text Login, solid slightly rounded white
  Register (`rounded-md`). After scrolling past the hero, and on all other
  routes, a light translucent frost with dark ink links and an emerald Register
  button keeps the bar readable; dropdowns and mobile menu stay opaque.
- **Unauthenticated:** prominent Login + Register buttons.
- **Authenticated:** avatar, name, role badge, dropdown:
  Dashboard (role-specific), My Appointments / Schedule Queue, Profile Settings,
  Logout. Logout clears session and shows a toast (FR-05, FR-08).
- Role badge colors use semantic tokens, not plain green (see §3).
- Collapses into a sheet/drawer on mobile.

### Footer
Brand logo, health disclaimer ("AI guidance does not replace professional
medical advice"), copyright, Quick navigation (Home, Find Specialists, How It
Works, AI Health Assistant), a dedicated **Company & support** column with
prominent About Us / Contact & support ticket links and the emergency number,
and social links including the modern X logo (FR-09, FR-41).

## 3. Design system

### Global transparent surface (`UI-GLOBAL-TRANSPARENT-THEME`, 2026-12-26)
One fixed `AmbientSurface` is mounted in `app/layout.tsx` for every route:
`bg-nirog-bg` with two soft green light blooms (`bg-nirog-primary/10`,
`bg-nirog-lime/20`, large blur). Cards use translucent `--card`
(`rgba(255,255,255,0.55)`) with `backdrop-blur-sm`; solid white/mint surfaces
in public and dashboard pages became `bg-white/40` / `bg-white/55` with
`backdrop-blur`. About/Contact stay in the footer with a dedicated column.

### Color tokens (owner-approved emerald/lime palette)
| Token | Hex | Use |
| --- | --- | --- |
| `--color-bg` | `#F5FAF6` | Light page background |
| `--color-primary` | `#18794E` | Light-mode primary, links, text |
| `--color-primary-soft` | `#DDF4E5` | Highlight surfaces, selected states |
| `--color-ink` | `#101B16` | Main text on light |
| `--color-border-dark` | `#24372D` | Borders in dark mode |
| `--color-bg-dark` | `#101B16` | Dark page background |
| `--color-surface-dark` | `#1A2A21` | Dark card surface |
| `--color-primary-dark` | `#69D69B` | Dark-mode primary |
| `--color-accent-dark` | `#203D30` | Dark accent surface |

### Semantic status colors (status-only — never reuse as brand colors)
| Status | Token | Hex |
| --- | --- | --- |
| Pending | `--color-status-pending` | `#F59E0B` |
| In-Progress | `--color-status-progress` | `#B45309` |
| Confirmed | `--color-status-confirmed` | `#2563EB` |
| Completed | `--color-status-completed` | `#18794E` |
| Cancelled | `--color-status-cancelled` | `#DC2626` |

Confirmed and Completed are deliberately different colors so badges are
readable at a glance. Feedback/rating stars may use the Pending amber.

### Typography and spacing
- Type scale: `12` caption, `14` small, `16` body, `20` h4, `24` h3, `32` h2, `40` hero.
- Spacing scale: `4, 6, 8, 12, 16, 24, 32` px.
- Card rule: every card row uses `grid items-stretch` and a fixed `min-h-*`
  so heights match even with different text lengths (NFR-04). Portrait
  `DoctorCard` uses `rounded-xl` with `min-h-96` (`UI-DOCTOR-CARD-PORTRAIT`,
  2026-12-25); both `DoctorCard` and `DepartmentCard` share the same
  `rounded-md` white CTA with a lucide icon (`UI-DEPARTMENT-CTA`, 2026-12-25).
- Sections use consistent vertical rhythm (`py-12` / `py-16`).
- Icons: `lucide-react`. Motion: `motion` (Framer Motion), pinned 14.14.0 — one
  orchestrated hero moment (headline fade-up, then the search bar slides up and
  settles into place with a gentle scale — `UI-HERO-SEARCH-ARRIVAL`) plus
  action-driven reveals; no fade-and-slide on every section, and reduced motion
  is respected.

## 4. Wireframes (ASCII)

**Home**
```
┌──────────────────── NAVBAR ────────────────────┐
└─────────────────────────────────────────────────┘
┌──────────────────── HERO ──────────────────────┐
│  Find verified specialist care, near you       │
│  [ Doctor name / City .......... ] [ Search ]  │
└─────────────────────────────────────────────────┘
   FEATURED VERIFIED SPECIALISTS  →  3 equal cards
   BROWSE BY DEPARTMENT           →  6 category cards
   HOW IT WORKS                   →  4 steps
   TRUST METRICS                  →  10,000+ / 98.4%
   TESTIMONIALS                   →  slider
```

**All Specialists**
```
[ Search ] [ Department ▾ ] [ Min fee ] [ Max fee ] [ Location ] [ Sort ▾ ]
┌────────┐ ┌────────┐ ┌────────┐
│ Doctor │ │ Doctor │ │ Doctor │   equal min-h cards
│ dept   │ │ dept   │ │ dept   │
│ ৳ fee  │ │ ৳ fee  │ │ ৳ fee  │
│ Book → │ │ Book → │ │ Book → │
└────────┘ └────────┘ └────────┘
             ‹ 1 2 3 ›
```

**Booking / slot picker**
```
Doctor: Dr. X — Cardiology — ৳ 800 — Online
Date: [ 2026-12-18 ]   Mode: [ In-Person | Online ]
┌ 09:00–09:30 ┐ ┌ 10:00–10:30 ┐ ┌ 11:00–11:30 ┐
│  Available  │ │  Booked     │ │  Available  │
└─────────────┘ └─────────────┘ └─────────────┘
[ Continue to payment ]
```

**Patient appointments**
```
Upcoming | Completed          [ status badge ]
┌──────────────────────────────────────────────┐
│ Dr. X   2026-12-18 10:00   [Confirmed]  [Cancel]│
└──────────────────────────────────────────────┘
```

**Operator queue**
```
Today's slots → patient rows
[ Mark attendance ] [ Pending ▾ ] [ Write prescription ] [ Attach note ]
```

**Admin verification**
```
Pending doctors → name, licence no., [View certificate], [Approve] [Reject]
```

**AI assistant**
```
┌──────────────────────────────────────┐
│ Nirog AI Health Assistant         │
│ User: chest pain and short breath... │
│ AI: Based on your symptoms, a        │
│ Cardiologist is recommended.         │
│ Suggested: Dr. X, Dr. Y              │
│ ⚠ AI guidance is not medical advice. │
└──────────────────────────────────────┘
[ Describe your symptoms... ] [ Send ]
```

## 5. Component inventory

Component kit: **shadcn** (owner decision 2026-12-19; setup via `UI-SHADCN`).
`Button`, `Input`, `Select`, `Textarea`, `Badge` (status), `Card`, `Avatar`,
`Tabs`, `Table`, `Dialog`/`Sheet`, `Toast`, `SearchBar`, `DoctorCard`,
`SlotCard`, `MetricCard`, `EmptyState`, `Skeleton`, `ChatBubble`, `FileUpload`,
`RoleBadge`, `StatusBadge`.

Reuse before creating. A component is extracted only after the same pattern
appears in more than one place (AGENTS §7).

## 6. Responsive, states, and accessibility

- Grid: 1 column mobile, 2 tablet, 3–4 desktop. Navbar collapses to a sheet.
- Every data view renders **loading**, **empty**, and **error** states as text
  or skeletons — never blank space.
- All feedback via Sonner/toast (NFR-02). Never `alert`, `confirm`, or `prompt`.
- Labels on inputs and icon buttons; visible focus rings; sufficient contrast
  using the tokens in §3.
- All content is realistic medical data — no Lorem Ipsum (NFR-03).

## 7. Out of scope here

Dark/light theme toggle, PDF invoice, wishlist (optional features — see
`project-scope.md`). No new CSS framework or second icon library.

## 8. Open decisions

| ID | Item |
| --- | --- |
| UD-05 | Component kit resolved: shadcn (2026-12-19). Test tooling still open. |
| UI-01 | Map on Contact page: embedded iframe URL vs simple link (no new map SDK). |
| UI-02 | Google login button visibility until UD-07 is decided. |
| UI-03 | Testimonial and metric content source — realistic sample data, approved before use. |
| UI-04 | **Resolved (OP-007):** Manrope (display) + Public Sans (body), loaded via `next/font` in `layout.tsx`. |
