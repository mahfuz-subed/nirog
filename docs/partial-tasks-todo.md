# TODO — Partial assignment items

> **Created 2026-12-25.** Companion to `ai-handoff.md` §6c and the assignment
> audit. Only the **partial / strict-match** items are tracked here; the
> remaining submission-blocking work (`SUBMIT-README-a/b`, `DEPLOY-a/b/c`,
> `SUBMIT-COMMITS`) is already in `ai-handoff.md` §6b/§6c.

## Each item is a separate operation — approve before implementing

- [x] **`ADMIN-DOCTOR-SUSPEND-UI`** — Add a Suspend / Reactivate button to each
      doctor card on `/dashboard/admin/doctors` (alongside Approve / Reject).
      **Done 2026-12-25** — see `operations/admin-doctor-suspend-ui.md`.
      - Why: assignment asks admins to "suspend/reactivate doctor accounts"
        from doctor verification/management; the API
        (`PATCH /api/admin/users/:id/suspend`) and `/dashboard/admin/users`
        already support it, but the doctor verification screen has no button.
      - Files: `client/src/app/dashboard/admin/doctors/page.tsx`,
        `client/src/api/admin.ts` (reuse `setUserSuspended`), spec in
        `docs/operations/`.
      - Needs owner decision? **No** — no conflict with existing decisions.
      - Verify: build/lint/typecheck + browser smoke (suspend/reactivate a
        test doctor, restore afterwards).

- [x] **`UI-BRAND-ICON`** — Add a healthcare icon mark to the Nirog wordmark in
      `navbar.tsx` and `footer.tsx`, and replace the plain `"X"` text in the
      footer with the modern X SVG logo (`lucide-react` or inline SVG).
      **Done 2026-12-25** — see `operations/ui-brand-icon.md`.
      - Why: assignment asks for "CareSync logo with modern healthcare icon"
        and "social links featuring the modern X logo".
      - **Needs owner decision: YES** — overrides OP-008 ("text wordmark only,
        no icon mark", 2026-12-17). Requires written scope change / explicit
        approval before code.

- [x] **`HERO-SPECIALTY-SEARCH`** — Hero bar replaced "Doctor name" with
      "Specialty", pushing `/doctors?specialty=<value>&city=<city>`; server
      `specialty` partial regex + `/doctors` filter field included.
      **Done 2026-12-25** — see `operations/specialty-search.md`.
      - Why: assignment asks for "search bar for quick specialist lookup by
        specialty or city"; current hero searches doctor name + city.
      - **Needs owner decision: YES** — overrides owner decision 2026-12-20
        (`OP-014`: doctor name + city). Requires explicit approval before code.

## Done / explicitly out of scope (no action)

- Optional distinction features (dark/light theme toggle, PDF invoice,
  wishlist) — **out of v1 scope** per `AGENTS.md` §1; do not add them here
  unless the owner approves a written scope change.
- Text wordmark only and hero doctor-name search were **owner decisions**,
  not accidental omissions; they are listed above only for strict assignment
  matching if the owner chooses to reverse them.
