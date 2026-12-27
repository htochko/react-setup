# Decision log — Mini-shop (Task 3)

## [Unreleased] - 2026-12-26

### Added

- Selected **Zustand** as the global state library for the Mini-shop (`state-management_htochko` branch).
- Documented domain catalog adaptation (20 downloadable Scrum/Agile printable products with `rating` metadata preserved).

### Decisions & Rationale

- **State library (Zustand vs Redux Toolkit):** Chose Zustand for lower boilerplate, direct selector subscriptions, and lighter store setup. Pairs naturally with **TanStack Query** in Task 4 for server/async caching without duplicating reducer ceremony.
- **Context vs Store:** Kept `ThemeContext` (light/dark theme, DOM attribute toggled only inside `useEffect`) in React Context because theme changes rarely and broadcasts broadly. Kept `products` and `cart` (with `localStorage` persistence and selective selectors) in Zustand to avoid unnecessary re-renders on frequent updates.
- **Code quality guardrails:** Added explicit type annotations on exported constants/functions (mentor requirement) and target keeping functions under 50 lines.

## 2026-12-26 — Session: State setup & catalog wiring

- **Step done:** Configured Zustand store (`shopStore`, selectors, dynamic category facets), updated `tsconfig.json`/linter rules, wired minimal `App.tsx` hydration; `dev` currently renders a blank screen.
- **Decision & justification:** Kept Zustand over RTK and postponed full Playwright suite until `dev` renders, while writing unit tests for store/selectors first — avoids flaky E2E runs on a broken mount and keeps feedback loops fast.
- **Concepts explained:** Vite `base` vs `basePath`, `persist` `partialize` for `localStorage`, immutable `toSorted()` and `<fieldset>`/`<legend>` for `oxc` rules, linter enforcement for explicit types and ≤50-line functions.
- **Open TODOs:** Inspect console error causing blank screen on `dev`, add Vitest coverage for store/selectors, expand `products.json` to 20 items with valid `public/images/` assets, add smoke E2E test.

## 2026-12-27 — Feature 3

- **Step done:** Shop data added, CartDrawer, ProductGrid added to App.
- **Decision & justification:** Kept products.json bundled directly into useShopStore with persist scoped strictly to cart via partialize so catalog updates are never shadowed by localStorage.
  Favored partial Zustand selectors (useShallow / item-level lookups) and synchronous within assertions in unit tests to keep re-renders minimal and avoid flaky async matches.
- **Concepts explained:** resolveJsonModule & partialize in Zustand. Partial selectors & React.memo (including useShallow, useCallback)
- **Open TODOs:** Wire and verify the final App.tsx integration for Feature 3 (category filtering, handleAddToCart, quantity updates, removal, and empty-state rendering), add smoke E2E test.
