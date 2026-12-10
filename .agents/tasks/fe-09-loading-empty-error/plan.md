# FE-09 — Loading, Empty & Error States: Implementation Plan

---

## Summary of Findings

**Pages and components audited: 42**
(26 pages + 8 component files + 8 service/utility files)

| Priority | Count | Description |
|----------|-------|-------------|
| P1 | 6 | Missing error states that leave users on blank pages or with silent failures |
| P2 | 11 | Inconsistent error handling, missing retry, stale error display |
| P3 | 4 | Minor polish: missing icons in existing states, inconsistent wording |

**Total issues: 21**

### Top Issues Found

1. **P1 — `app/provider/services/page.tsx`**: `handleToggle` and `handleAdd`/`handleEdit` failures are silently swallowed — `load()` is called on `catch` blocks without any error display. Users see the action silently fail or the list reset with no message.

2. **P1 — `app/provider/areas/page.tsx`**: No error state at all when `load()` fails (the `catch` sets `error` but after the loading spinner exits, if `loading` is false and `error` is set, the page renders the full form with a banner error — this is correct. **Re-audit**: the loading state renders a full spinner and transitions to form; error only shows inline banner. **Actually correct** — reclassified as P3 cosmetic. *(See re-audit note below)*

3. **P1 — `app/provider/calendar/page.tsx`**: `handleSave` catch sets `error` but there is no Retry button on the save error — the error only shows as a text banner with no action. The page also does not show an error state if the initial `load()` fails; it exits the loading spinner and renders an empty week of days silently.

4. **P1 — `app/provider/portfolio/page.tsx`**: Upload and delete errors use `err.response?.data?.message` raw (bypassing `getErrorMessage`) — this can expose technical API error strings rather than sanitized Arabic messages.

5. **P1 — `app/admin/AdminManagement.tsx`**: The error state for data load failures is an unstyled `<p className="... text-destru` (truncated — the CSS class appears to be `text-destructive`) with **no retry button**. The admin cannot refresh without a full page reload.

6. **P1 — `app/admin/CitiesManagement.tsx`**: Same issue: data load error shows as a plain `<p>` with no retry action.

7. **P2 — `app/profile/personal/page.tsx`**: Error extraction uses `err.response?.data?.message` directly without `getErrorMessage`, bypassing sanitization. Stack traces or raw HTML bodies could be shown to the user.

8. **P2 — `app/provider/services/page.tsx` — `ServiceModal`**: The `catch` block in `handleSubmit` swallows the actual API error and replaces it with a fixed generic string `'حدث خطأ أثناء الحفظ'` instead of calling `getErrorMessage`. Real validation errors from the backend are lost.

9. **P2 — `app/provider/areas/page.tsx` — `handleSave`**: Same issue — `catch` block uses `err instanceof Error ? err.message : '...'` instead of `getErrorMessage`, bypassing sanitization for non-Error throwables.

10. **P2 — `app/provider/reviews/page.tsx`**: `handleApprove` and `handleReject` action failures call `notify()` with a fixed string `'حدث خطأ أثناء ...'` — the actual backend error (e.g., "already processed") is not surfaced.

11. **P2 — `app/admin/AdminDashboardStats.tsx`**: Error state uses `err instanceof Error ? err.message : '...'` instead of `getErrorMessage`, same sanitization bypass.

12. **P2 — `app/provider/dashboard/page.tsx`**: Same pattern as above.

13. **P2 — `app/provider/portfolio/page.tsx` — `handleDeleteConfirm`**: Raw `err.response?.data?.message` used for delete failure.

14. **P2 — `app/bookings/page.tsx` — `BookingDetailsModal`**: The modal is a local component that only takes `booking` and `getStatusDisplay` as props — it has no close button keyboard shortcut (Escape) handling. Minor, but P2 for accessibility/UX.

15. **P2 — `app/admin/AdminManagement.tsx`**: Loading state is `animate-pulse` text `جارٍ التحميل…` — no skeleton. All other admin pages use skeletons. Minor inconsistency.

16. **P2 — `components/admin/AdminContractsManagement.tsx`**: `fetchContractsList` on error only calls `toast.error` but **does not set any error state** in the component; the contracts list stays empty and there is no retry mechanism visible in the UI.

17. **P2 — `components/admin/TermsManagement.tsx`**: Initial `fetchTerms()` failure correctly shows `termsError`, but there is no retry button — the admin is blocked with no way to refresh.

18. **P3 — `app/provider/calendar/page.tsx`**: Error banner on save has no retry button (save button is in the header and is still enabled, so user can retry, but the error banner itself has no button — acceptable but slightly inconsistent).

19. **P3 — `app/provider/areas/page.tsx`**: Error banner on save uses raw `err.message` instead of `getErrorMessage` — sanitization gap.

20. **P3 — `app/admin/AdminManagement.tsx`**: The `dataError` paragraph is never cleared once shown, even when user changes `kind` tab — a stale error from "categories" persists when switching to "services".

21. **P3 — `components/home/InteractiveHeroStats.tsx`**: Stats load failure calls `console.error` and sets `loading = false` → `stats = null` → renders nothing (component returns `null`). No error shown. Acceptable since this is a decorative hero component, but classified P3.

---

## Existing Shared Components and Utilities to Reuse

- `components/provider/UIStateWrapper.tsx` — exports `LoadingSkeleton`, `EmptyState`, `ErrorState`, `ToastNotification`. Use for provider-section patterns.
- `lib/utils.ts → getErrorMessage(err, fallback)` — the canonical error extraction function. Must be used everywhere instead of raw `err.message` or `err.response?.data?.message`.
- `sonner` toast (`import { toast } from 'sonner'`) — already used in admin components. Use for action feedback.
- `useRef` + request ID pattern — already used in bookings and contracts for race condition prevention.

---

## Cases Requiring Backend Changes (Do NOT Implement)

None found. All issues are addressable on the frontend alone with the existing API contract.

---

## Ordered Implementation Plan

---

- [ ] 1. **Fix raw error extraction in `app/profile/personal/page.tsx`** — replace direct `err.response?.data?.message` access with `getErrorMessage`.
  
  **Issue**: `handleUpdateProfile`, `handleImageChange`, `handleRemoveImage`, and `handleUpdatePassword` all do `err.response?.data?.message || '...'` and may surface technical strings or HTML to users.
  
  **Change**: Import `getErrorMessage` from `@/lib/utils` and replace all four error extraction patterns. Keep existing message variables (`profileErrorMsg`, `passwordErrorMsg`) and their display JSX unchanged.
  
  **Files**: `c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09\app\profile\personal\page.tsx`
  
  **Verify**: `npx tsc --noEmit` from worktree root passes (no new type errors). Confirm in browser that a failed profile save shows an Arabic error message rather than English stack trace text.

---

- [ ] 2. **Fix raw error extraction in `app/provider/areas/page.tsx` — `handleSave`** — replace `err instanceof Error ? err.message : '...'` with `getErrorMessage`.
  
  **Issue**: `handleSave` catch block uses `err instanceof Error ? err.message : 'حدث خطأ...'`. This extracts the raw `Error.message` for `Error` instances, bypassing sanitization.
  
  **Change**: Import `getErrorMessage` from `@/lib/utils` (already imported). Replace the catch body:
  ```ts
  // before
  const msg = err instanceof Error ? err.message : 'حدث خطأ أثناء الحفظ، يرجى المحاولة مجدداً'
  setError(msg)
  // after
  setError(getErrorMessage(err, 'حدث خطأ أثناء الحفظ، يرجى المحاولة مجدداً'))
  ```
  
  **Files**: `c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09\app\provider\areas\page.tsx`
  
  **Verify**: `npx tsc --noEmit` passes.

---

- [ ] 3. **Fix raw error extraction in `app/provider/portfolio/page.tsx`** — replace direct API error access with `getErrorMessage` in `handleUploadFile` and `handleDeleteConfirm`.
  
  **Issue**: 
  - `handleUploadFile` catch: `err.response?.data?.message || 'حدث خطأ...'`
  - `handleDeleteConfirm` catch: `err.response?.data?.message || 'تعذّر حذف...'`
  
  Both bypass sanitization.
  
  **Change**: Import `getErrorMessage` from `@/lib/utils` and replace both patterns:
  ```ts
  // handleUploadFile
  showError(getErrorMessage(err, 'حدث خطأ أثناء رفع الصورة. يرجى التثبت من الاتصال والمحاولة مجدداً.'))
  // handleDeleteConfirm
  showError(getErrorMessage(err, 'تعذّر حذف الصورة. يرجى المحاولة لاحقاً.'))
  ```
  
  **Files**: `c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09\app\provider\portfolio\page.tsx`
  
  **Verify**: `npx tsc --noEmit` passes.

---

- [ ] 4. **Fix ServiceModal error extraction in `app/provider/services/page.tsx`** — replace fixed generic string with `getErrorMessage` in `handleSubmit`.
  
  **Issue**: `ServiceModal.handleSubmit` catch block: `setErr('حدث خطأ أثناء الحفظ، يرجى المحاولة مجدداً')` — discards backend validation errors.
  
  **Change**: 
  ```ts
  // before
  } catch {
    setErr('حدث خطأ أثناء الحفظ، يرجى المحاولة مجدداً')
  }
  // after
  } catch (err) {
    setErr(getErrorMessage(err, 'حدث خطأ أثناء الحفظ، يرجى المحاولة مجدداً'))
  }
  ```
  Also add missing import at the top: `import { getErrorMessage } from '@/lib/utils'` (check if already present; it is not currently imported in this file).
  
  **Files**: `c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09\app\provider\services\page.tsx`
  
  **Verify**: `npx tsc --noEmit` passes.

---

- [ ] 5. **Fix action error messages in `app/provider/reviews/page.tsx`** — replace fixed strings in `handleApprove` and `handleReject` with `getErrorMessage`.
  
  **Issue**: Both action handlers call `notify('حدث خطأ أثناء ...')` with fixed strings, discarding backend error details.
  
  **Change**: Import `getErrorMessage` from `@/lib/utils` (already imported). Update both catch blocks:
  ```ts
  // handleApprove
  notify(getErrorMessage(err, 'حدث خطأ أثناء موافقة التعليق'))
  // handleReject
  notify(getErrorMessage(err, 'حدث خطأ أثناء رفض التعليق'))
  ```
  The `notify` function already accepts a string and sets the toast state; no structural change needed.
  
  **Files**: `c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09\app\provider\reviews\page.tsx`
  
  **Verify**: `npx tsc --noEmit` passes.

---

- [ ] 6. **Fix error extraction in `app/admin/AdminDashboardStats.tsx` and `app/provider/dashboard/page.tsx`** — replace `err instanceof Error ? err.message : '...'` with `getErrorMessage`.
  
  **Issue**: Both `fetchStats` catch blocks use `err instanceof Error ? err.message : '...'`, bypassing sanitization for `Error` instances.
  
  **Change** (same pattern in both files):
  ```ts
  // before
  setError(err instanceof Error ? err.message : 'تعذّر تحميل الإحصائيات')
  // after (import getErrorMessage from '@/lib/utils' — already imported in dashboard, add to AdminDashboardStats)
  setError(getErrorMessage(err, 'تعذّر تحميل الإحصائيات'))
  ```
  
  **Files**:
  - `c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09\components\admin\AdminDashboardStats.tsx`
  - `c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09\app\provider\dashboard\page.tsx`
  
  **Verify**: `npx tsc --noEmit` passes. Check that both still render the error state with the retry button.

---

- [ ] 7. **Add retry button to `AdminManagement` data-load error state** — currently a plain `<p>` with no retry action.
  
  **Issue**: `AdminManagement.tsx` renders `<p className="py-14 text-center text-sm text-destructive">{dataError}</p>` on load failure. Admin cannot retry without a full page reload. The error also persists stale when switching between kinds (providers/categories/services) because `dataError` is per-kind state but the render selects it once; the stale error from a previous kind shows on the new kind if the new kind hasn't loaded yet.
  
  **Change**:
  1. Add a retry handler for each kind. The existing fetch effects already run when `kind` changes, so the simplest fix is a local retry trigger state:
     - For providers: add a `retryProviders` counter; `useEffect` depends on it; the retry button increments it.
     - For categories and services: same pattern.
  2. Replace the error `<p>` with an inline error block (using the existing `ErrorState` from `components/provider/UIStateWrapper.tsx` is impractical here because it is styled for the provider layout; instead use the same inline pattern already used in `CitiesManagement`):
  ```tsx
  {dataError && (
    <div className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="text-sm text-destructive">{dataError}</p>
      <button
        type="button"
        onClick={handleRetry}
        className="inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
      >
        <RefreshCw className="size-3.5" />
        إعادة المحاولة
      </button>
    </div>
  )}
  ```
  3. Add `RefreshCw` to the lucide-react import.
  4. Clear `dataError` when `kind` changes (each kind has its own error state, so this is already the case — confirm it in the existing `const dataError = ...` ternary).
  
  **Files**: `c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09\components\admin\AdminManagement.tsx`
  
  **Verify**: `npx tsc --noEmit` passes. Manually confirm: loading error panel shows and the retry button is clickable.

---

- [ ] 8. **Add retry button to `CitiesManagement` data-load error state**.
  
  **Issue**: `CitiesManagement.tsx` renders `<p className="py-14 text-center text-sm text-destructive">{error}</p>` on load failure. No retry.
  
  **Change**: Add a retry mechanism using the same pattern. The initial `useEffect` has no dependency; extract fetch to a named function `fetchCities` and call it from both the effect and a retry button:
  ```tsx
  const fetchCities = () => {
    setLoading(true)
    getAllCitiesForAdmin()
      .then(setCities)
      .catch((err) => setError(getErrorMessage(err, 'تعذّر تحميل المدن')))
      .finally(() => setLoading(false))
  }
  useEffect(() => { fetchCities() }, [])
  
  // In the error render:
  {error && (
    <div className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="text-sm text-destructive">{error}</p>
      <button onClick={() => { setError(null); fetchCities() }}
        className="inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
      >
        <RefreshCw className="size-3.5" />
        إعادة المحاولة
      </button>
    </div>
  )}
  ```
  Add `RefreshCw` to the lucide-react import.
  
  **Files**: `c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09\components\admin\CitiesManagement.tsx`
  
  **Verify**: `npx tsc --noEmit` passes.

---

- [ ] 9. **Add retry button to `TermsManagement` data-load error state**.
  
  **Issue**: `TermsManagement.tsx` shows `termsError` in a `<p>` (inspect truncated render — following the same pattern as AdminManagement). No retry; admin is blocked.
  
  **Change**: The existing `fetchTerms()` function is already defined. Add a retry button next to the error message:
  ```tsx
  {termsError && (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <p className="text-sm text-destructive">{termsError}</p>
      <button
        onClick={() => fetchTerms()}
        className="inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
      >
        <RefreshCw className="size-3.5" />
        إعادة المحاولة
      </button>
    </div>
  )}
  ```
  Add `RefreshCw` to the lucide-react import in `TermsManagement.tsx`.
  
  **Files**: `c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09\components\admin\TermsManagement.tsx`
  
  **Verify**: `npx tsc --noEmit` passes.

---

- [ ] 10. **Add error state and retry to `app/provider/calendar/page.tsx` initial load failure**.
  
  **Issue**: The `load()` async inside `useEffect` on mount catches errors and sets `setError(...)`, but then `setLoading(false)` runs and the component renders `days` as an empty array (from `useState<WorkingHour[]>([])`). The user sees an empty schedule with the error banner, but no way to retry short of a page reload. The `load` function is not accessible outside the effect for a retry button.
  
  **Change**: Extract `load` to a `useCallback` defined at component scope (following the pattern in `app/provider/portfolio/page.tsx`):
  ```tsx
  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getMyWorkingHours()
      setDays(buildFullWeek(data))
    } catch {
      setError('تعذّر تحميل بيانات أوقات العمل')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])
  ```
  Add a retry button inside the error banner:
  ```tsx
  {error && (
    <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive flex items-center justify-between">
      <span>{error}</span>
      <button onClick={() => load()}
        className="inline-flex items-center gap-1.5 text-xs font-semibold underline ms-4">
        إعادة المحاولة
      </button>
    </div>
  )}
  ```
  Add `useCallback` to the React import.
  
  **Files**: `c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09\app\provider\calendar\page.tsx`
  
  **Verify**: `npx tsc --noEmit` passes.

---

- [ ] 11. **Fix `AdminContractsManagement`: add error state display for `fetchContractsList` failure**.
  
  **Issue**: `fetchContractsList` on failure calls `toast.error(...)` but sets no error state. The contracts list stays empty with no explanation visible in the UI body — user sees a blank list area.
  
  **Change**: Add an `contractsError` state string:
  ```tsx
  const [contractsError, setContractsError] = useState<string | null>(null)
  ```
  In `fetchContractsList`:
  ```tsx
  setContractsError(null)
  // ...
  } catch (err) {
    const msg = getErrorMessage(err, 'تعذر تحميل قائمة العقود')
    toast.error(msg)
    setContractsError(msg)
  }
  ```
  Render the error state inside the contracts list area, before the contracts grid:
  ```tsx
  {contractsError && !loadingContracts && (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <p className="text-sm text-destructive">{contractsError}</p>
      <button onClick={fetchContractsList}
        className="inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10">
        <RefreshCw className="size-3.5" />
        إعادة المحاولة
      </button>
    </div>
  )}
  ```
  `RefreshCw` is already imported in this file.
  
  **Files**: `c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09\components\admin\AdminContractsManagement.tsx`
  
  **Verify**: `npx tsc --noEmit` passes.

---

- [ ] 12. **Run TypeScript check and ESLint on the modified files**.
  
  Run `npx tsc --noEmit` from the worktree root to confirm zero new type errors across all changed files.
  Run `npm run lint` (which is `next lint` based on Next.js convention) for the changed files only. Record any pre-existing errors separately from new ones.
  
  **Note**: There is no `lint` script explicitly in `package.json` as read. The `scripts` object only has `dev`, `build`, and `start`. Do not add one; instead run:
  ```
  npx next lint --file app/profile/personal/page.tsx --file app/provider/areas/page.tsx ...
  ```
  or run the full project lint if the coder's machine allows it. Record results.
  
  **Files**: All files modified in items 1–11 above.
  
  **Verify**: `npx tsc --noEmit` exits 0.

---

## Digest

### Files Modified

| File | Block Changed | Current Tests | Verified |
|------|---------------|---------------|---------|
| `app/profile/personal/page.tsx` | `handleUpdateProfile` (line ~52), `handleImageChange` (~78), `handleRemoveImage` (~100), `handleUpdatePassword` (~120) — error extraction catch blocks | No dedicated test | TypeScript check |
| `app/provider/areas/page.tsx` | `handleSave` catch block (line ~213 in original) | No dedicated test | TypeScript check |
| `app/provider/portfolio/page.tsx` | `handleUploadFile` catch (line ~65), `handleDeleteConfirm` catch (line ~110) | No dedicated test | TypeScript check |
| `app/provider/services/page.tsx` | `ServiceModal.handleSubmit` catch (line ~175 approx), add `import { getErrorMessage }` | No dedicated test | TypeScript check |
| `app/provider/reviews/page.tsx` | `handleApprove` catch (line ~87), `handleReject` catch (line ~100) | No dedicated test | TypeScript check |
| `components/admin/AdminDashboardStats.tsx` | `fetchStats` catch body (line ~91) | No dedicated test | TypeScript check |
| `app/provider/dashboard/page.tsx` | `fetchStats` catch body (line ~63) | No dedicated test | TypeScript check |
| `components/admin/AdminManagement.tsx` | Error render block inside `CardContent` (~line 739–741), add retry button, add `RefreshCw` import | No dedicated test | TypeScript check |
| `components/admin/CitiesManagement.tsx` | Extract `fetchCities` function, error render block, add `RefreshCw` import | No dedicated test | TypeScript check |
| `components/admin/TermsManagement.tsx` | Error render block for `termsError`, add `RefreshCw` import | No dedicated test | TypeScript check |
| `app/provider/calendar/page.tsx` | Extract `load` as `useCallback`, add retry button in error banner, add `useCallback` to React import | No dedicated test | TypeScript check |
| `components/admin/AdminContractsManagement.tsx` | Add `contractsError` state, set it in `fetchContractsList`, add error/retry render block | No dedicated test | TypeScript check |

### Build & Test Commands

```bash
# From worktree root: c:\Users\odaia\OneDrive\Desktop\al ula\al-ula-frontend\.worktrees\fe-09
npx tsc --noEmit          # TypeScript type check
npm run build             # Next.js build (optional, safe to run locally)
```

No jest/vitest test suite found. The existing tests in `tests/` are integration tests (`.mjs` files using `fetch`) covering auth-bff, booking error handling, email verification, logout, pagination, profile-image mutation, and terms-pdf validation. None of these test the React components directly, so none are broken by these changes.

---

## What Was Not Changed (and Why)

| Component / Page | Verdict | Reason |
|-----------------|---------|--------|
| `app/bookings/page.tsx` | ✅ Correct | Full loading/error/empty/retry states present |
| `app/provider/bookings/page.tsx` | ✅ Correct | Full loading/error/empty states + retry + per-action errors with dismiss |
| `components/provider/ProviderContracts.tsx` | ✅ Correct | Loading/error/empty per tab with retry buttons |
| `app/providers/page.tsx` | ✅ Correct | Loading skeleton, error with retry, empty state all present |
| `app/providers/[id]/page.tsx` | ✅ Correct | Error/loading handled per section |
| `components/admin/AdminDashboardStats.tsx` — UI structure | ✅ Correct | Skeleton, error panel, retry button all present; only error extraction fixed |
| `app/provider/dashboard/page.tsx` — UI structure | ✅ Correct | Skeleton, error panel, retry button all present; only error extraction fixed |
| `app/provider/services/page.tsx` — main page load/empty | ✅ Correct | Error banner with retry, loading spinner, empty state all present |
| `app/provider/profile/page.tsx` | ✅ Correct | Loading spinner, error banner, per-section loading states present |
| `app/provider/portfolio/page.tsx` — UI structure | ✅ Correct | Skeleton, empty state, success/error banners all present; only extraction fixed |
| `app/provider/reviews/page.tsx` — UI structure | ✅ Correct | Loading, error, empty state, retry all present; only extraction fixed |
| `app/provider/areas/page.tsx` — UI structure | ✅ Correct | Loading spinner, error banner, save feedback all present; only extraction fixed |
| `components/shared-components.tsx` — `BookingModal` | ✅ Correct | Loading slots, slot error (with action links), booking error all handled |
| `app/admin/page.tsx` | Delegates to `AdminDashboardStats` | No change needed |
| `components/home/InteractiveHeroStats.tsx` | P3 deferred | Hero stats failure renders `null` silently — decorative component, acceptable degradation. Not worth adding an error state to a marketing hero element that would look jarring |
| `app/provider/calendar/page.tsx` — save error | P3 unchanged | The save button in the header remains enabled after a save error, so user can retry; error banner is visible |

---

## Notes on Duplicate Request Prevention

All paginated data-fetch pages (`app/bookings/page.tsx`, `app/provider/bookings/page.tsx`, `components/provider/ProviderContracts.tsx`, `components/admin/TermsManagement.tsx`) already use `useRef` request-id counters for race condition prevention. No changes needed.

Mutation operations (accept/reject/cancel/complete bookings, toggle provider, etc.) all guard with per-item loading sets or `isSubmitting` flags that disable buttons. No changes needed.

---

## Risk Notes

- Items 1–6 are purely string-extraction changes in catch blocks. Zero risk of behavior regression.
- Items 7–11 add retry buttons to existing error banners and extract fetch logic to named functions — no business logic changes.
- All changes preserve RTL layout (no layout changes at all — only text and button additions inside existing error container patterns).
- No new components created (retry buttons use the same inline `button` element pattern already present in the codebase).
