# UI-NAVBAR-TRANSPARENT — Transparent navbar + contrast-aware buttons

> **Status: Approved 2026-12-25 (owner, based on the ROX navbar screenshot).**
> Governing rules: `../../AGENTS.md`. Design review: `@frontend-design` skill.
> Client-only visual change; no new dependency, no server change.

## Scope

`client/src/components/navbar.tsx` only. Site-wide transparent styling of other
components is explicitly deferred to a separate operation.

## Visual rules

- **Over the home hero** (`pathname === "/"` and `scrollY < 40`): the header is
  `fixed` so it overlays the hero photograph rather than reserving a light strip
  above it, and is fully transparent — no fill, no bottom border, no shadow.
  Wordmark, links, and secondary action are white; the primary CTA is solid white
  with dark ink. Active/hovered links sit on a subtle translucent rounded chip.
  On all other routes the header stays `sticky` in normal flow.
- **After scrolling the home page, and on every other route:** the header uses a
  translucent light frost (`bg-nirog-bg/80 backdrop-blur-md`) with a soft
  `border-nirog-mint/60` hairline so scrolling content cannot bleed behind text.
  Links and secondary action use `text-nirog-ink`, active/hovered links use
  `bg-nirog-mint/70 text-nirog-primary`, and the primary CTA uses
  `bg-nirog-primary text-white`.
- **Button shape:** `rounded-md` (~6px) — slightly rounded, neither pill nor
  square. Secondary "Login" is plain text with a rounded hover chip (no border
  box); primary "Register" is a solid high-contrast button.
- All dropdowns and the mobile menu keep their opaque `bg-nirog-bg` surface and
  dark ink so they stay legible in both header modes.
- Uses only existing owner-approved emerald/lime tokens, Manrope + Public Sans,
  and `lucide-react`. No gradients, no new CSS framework, no second UI kit.

## Why the scroll check

The navbar is global and sticky, while only the home page opens with a dark
photo hero. Light-on-transparent text would be unreadable on light pages and
once the hero scrolls away. `useSyncExternalStore` subscribes to a passive
`scroll` listener and derives the contrast mode from `pathname` plus the scroll
position (server snapshot defaults to top); no extra dependency or layout
measurement is needed.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. `/` at top: bar shows no background or border; wordmark/links/Login are
   white, Register is solid white with dark text.
3. `/` after scrolling past the hero, and `/doctors`: bar gains light frost,
   dark links, emerald Register button; dropdown and mobile menu remain readable.
4. Authenticated state: avatar/name/role dropdown and Logout remain legible in
   both modes; no `alert`/`confirm`/`prompt` introduced.
