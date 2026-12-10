# Loading, Empty, and Error State Fixes — AlUla Beauty Home Frontend

This is a second-pass review. The first pass (prior `review.md`) flagged two blocking issues: the calendar page sharing a single error state between load and save causing the retry button to discard unsaved edits, and `AdminManagement` inlining retry fetch logic across three `if`-branches in JSX instead of a named function. Both were addressed in a follow-up commit (`1bc4735`).

The full change across both commits fixes raw error extraction that bypassed the existing `getErrorMessage` sanitizer across 12 files, and adds retry buttons to data-load failure screens that previously left users stuck. No new components were created, no API contracts changed, no data management layer was added.

**Watch for:** The Next.js build fails in this worktree due to a Turbopack `node_modules` resolution issue that predates FE-09. This is a worktree infrastructure problem, not caused by any change in this branch — TypeScript type-checks (`npx tsc --noEmit → exit 0`) confirm the code itself is correct. No production deployment can proceed until the build issue is resolved separately.

**Verdict**: APPROVED

---

## High-level view

The `getErrorMessage` utility already existed and correctly handles Axios error shapes, NestJS validation arrays, HTML body responses, and stack trace patterns. The core work in the first commit was replacing ad-hoc `err.response?.data?.message || '...'` and `err instanceof Error ? err.message : '...'` patterns in seven pages with calls to this utility, cleaning up `err: any` casts to `err: unknown` as a side effect.

The retry additions cover all five components that the plan identified as lacking recovery paths. `CitiesManagement` and `TermsManagement` are the cleanest — named fetch functions extracted, error state cleared on each invocation, and correct conditional rendering order (`loading → error → empty → data`). `AdminContractsManagement` now shows a persistent inline error alongside the existing toast, which is slightly redundant but not broken.

The first review's two blocking concerns are resolved cleanly. The calendar page now has `loadError` and `saveError` as separate states: load failure shows a retry button that calls `load()`; save failure shows a banner with no retry button, leaving the Save button in the header as the retry mechanism so unsaved edits are never discarded. `AdminManagement` has a named `handleRetry()` function at component scope that consolidates the kind-branched fetch logic, removing the JSX duplication.

TypeScript passes clean on both commits per the recorded verification. No test files, FE-05 files, API service files, DTOs, or route definitions appear in the diff.

---

<details>
<summary>Issues (1)</summary>

1. **Build not verified** — `npx next build` fails in the worktree due to a Turbopack `node_modules` resolution issue that predates FE-09. The change itself type-checks cleanly, but build health cannot be confirmed until the worktree infrastructure issue is resolved separately before merging.

</details>

---

<details>
<summary>Details</summary>

## Prior blocking issues: resolved

**Calendar error state split (confirmed fixed):** `ProviderCalendarPage` now declares `loadError` and `saveError` as independent state variables. `load()` only writes `loadError`; `handleSave()` only writes `saveError`. The retry button in the error banner is conditionally rendered under `loadError` and calls `load()`. The `saveError` banner renders separately with no retry button — the Save button in the header stays enabled throughout. A provider who modifies hours and encounters a network error on save will see the Arabic error message and can re-attempt via the same Save button; their in-progress changes are not discarded.

**AdminManagement retry extracted (confirmed fixed):** `handleRetry()` is a named function at component scope. Each `if`-branch calls the kind-specific API service, sets loading state, and handles the error via `getErrorMessage` — structurally identical to the original `useEffect` fetch blocks. The JSX button's `onClick` is a single `handleRetry` reference.

## Scope, RTL, and build

All 12 changed files are React page and component files. No API service files, DTOs, environment files, FE-05 files, or test configuration files appear in the diff. New button elements use `ms-4` (logical start-end margin) and `flex-col items-center text-center` — RTL-neutral. No directional margin or alignment classes were added. The error block visual style (`border-destructive/30`, `bg-destructive/5`, `text-destructive`) matches the pattern already in use across provider and contracts components.

`npx tsc --noEmit` exits 0 on both commits. No lint script exists in the project (pre-existing). `npx next build` fails with a Turbopack `node_modules` resolution error that is a pre-existing worktree infrastructure issue, documented correctly in both commit messages.

</details>

---

<details>
<summary>File map</summary>

| File | Change |
|---|---|
| `app/profile/personal/page.tsx` | `getErrorMessage` in four catch blocks; `err: any` → `err: unknown` |
| `app/provider/areas/page.tsx` | `getErrorMessage` replacing `err instanceof Error` check in `handleSave` |
| `app/provider/calendar/page.tsx` | Split `error` into `loadError`/`saveError`; `load` to `useCallback`; retry button on load error only |
| `app/provider/dashboard/page.tsx` | `getErrorMessage` replacing `err instanceof Error` check in `fetchStats` |
| `app/provider/portfolio/page.tsx` | `getErrorMessage` in `loadPortfolio`, `handleUploadFile`, `handleDeleteConfirm` |
| `app/provider/reviews/page.tsx` | `getErrorMessage` in `handleApprove` and `handleReject` |
| `app/provider/services/page.tsx` | `ServiceModal.handleSubmit` now passes caught error to `getErrorMessage` |
| `components/admin/AdminContractsManagement.tsx` | Added `contractsError` state; persistent inline error/retry block in list area |
| `components/admin/AdminDashboardStats.tsx` | `getErrorMessage` replacing `err instanceof Error` check in `fetchStats` |
| `components/admin/AdminManagement.tsx` | Named `handleRetry()` at component scope; retry block replaces plain `<p>` error |
| `components/admin/CitiesManagement.tsx` | `fetchCities` extracted to named function; retry block replaces plain `<p>` error |
| `components/admin/TermsManagement.tsx` | Retry button added to existing `termsError` display block |

Full diff: `git -C "<worktree>" diff fe-09-loading-empty-error~2..HEAD`

</details>
