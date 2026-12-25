# UI-DOCTOR-CARD-PORTRAIT — Full-bleed portrait specialist card

> **Status: Approved 2026-12-25 (owner, based on the screenshot; rounded edges
> aligned with the site's existing cards).**
> Governing rules: `../../AGENTS.md`. Design review: `@frontend-design` skill.
> Client-only visual change to one component; no new dependency, no server change.

## Scope

`client/src/components/doctor-card.tsx` only. Grids in `featured-doctors.tsx`
and `app/doctors/page.tsx` are unchanged.

## Visual rules

- Tall `min-h-96` card with `rounded-xl` (12px) edges — the same radius family
  as shadcn `Card` and the rest of the site — and a visible white frame
  (`ring-[5px] ring-white`) with a soft outer shadow so the frame reads against
  the light page background, like the inspiration card's white border. CTA uses
  `rounded-md` to match the navbar button.
- Full-bleed `profileImage` (`Image fill`, `object-cover object-top`) with a
  bottom scrim `from-nirog-ink/90 via-nirog-ink/45 to-transparent` for legible
  white text. A frosted/blurred bottom panel was tried and reverted on
  2026-12-25 because the blur covered the doctor's face. When `profileImage` is
  missing, a `bg-nirog-forest` surface with a muted initial is shown — never a
  stock face for a real doctor.
- Bottom content stack (left aligned, `p-5`):
  1. Meta row: `MapPin` + `location`, `Star` + `rating` (or "New" when unset).
  2. Name (Manrope `text-title` semibold) + `BadgeCheck` in `text-nirog-lime`
     (public doctor results are filtered `isVerified: true` server-side).
  3. `qualification`, `line-clamp-2` to keep card heights consistent.
  4. White "Book an Appointment" CTA with `CalendarDays` icon and dark ink.
- Uses only existing emerald/lime tokens, Manrope + Public Sans, and
  `lucide-react`. No fabricated patient counts or years of experience, no
  fake verification numbers, no gradient CTA, no arrow suffix.

## Interaction and accessibility

The CTA is a single `<Link href={/doctors/${doctor._id}}>` with
`after:absolute after:inset-0` inside a `relative` card, so the whole card is
clickable without nesting anchors. Focus stays on the CTA link and shows a
visible ring.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Home page and `/doctors` render cards with `rounded-xl` edges, photo or
   initials fallback, legible white text over the scrim, and the white CTA.
3. Clicking a card opens `/doctors/[id]`; keyboard focus ring is visible.
