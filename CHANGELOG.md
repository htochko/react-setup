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

## 2026-12-28 — Feature 4

### Added

- `CartUiContext` (`src/context/CartUiContext.tsx`) for ephemeral cart flyout state (`isCartOpen`, `openCart`, `closeCart`, `toggleCart`) without polluting the persisted domain `shopStore`.
- `CartSummaryFlyout` (`src/components/CartSummaryFlyout.tsx`) with a native modal `<dialog>` (`useRef`, `showModal()`, `close()`, `onCancel`), integrated `<CartBadge />`, and live cart total summary.
- Unit and hook tests in `src/context/CartUiContext.test.tsx` and `src/components/CartSummaryFlyout.test.tsx`, plus `HTMLDialogElement.prototype.showModal` / `close` mocks in `src/setupTests.ts` wired into Vitest.
- Playwright end-to-end test in `e2e/cart-summary.spec.ts` covering adding items, opening/closing the native `<dialog>`, and persisting summary state across reloads.

### Changed

- Integrated `<CartSummaryFlyout />` into `src/App.tsx` in place of standalone `<CartDrawer />` / `<CartBadge />` mounts so summary state persists across navigation outside route content.
- Adjusted `CartSummaryFlyout` styling to inline `position: sticky` / `bottom` layout without extra CSS files or UI component libraries, and removed backdrop `onClick` on `<dialog>` to satisfy `oxc(jsx-a11y/click-events-have-key-events)`.
- Extracted helper functions in test and setup files (`wrapper`, `showModalMock`, `closeDialogMock`) to outer scope to satisfy Oxlint rules.

## 2026-12-28 — Feature 5

### Added

- ThemeCotext, Toggle button which uses useTheme (calls useContext), so chosen theme are kept in local Storage
- base.css that keeps theme variabless
- Unit, e2e tests

## 2026-12-28 — Feature 6

### Docs

- Added Context-vs-store state architecture rationale in `README.md`.

## 2026-12-28 — Feature 7: Cart persistence

### Added

- Unit test in `src/store/shopStore.test.ts` verifying safe fallback to an empty cart when persisted `localStorage` JSON is corrupted or truncated.
- Confirmed E2E persistence check in `e2e/cart-summary.spec.ts` across page reloads.

### Fixed

- Ensured cart hydration from `localStorage` handles invalid JSON gracefully without crashing the app.

### **Open TODOs:**

- styles, check why deploy.yml doesn't work

## 2026-12-28 — Feature 8: Unit tests

### Added

- Comprehensive Vitest + React Testing Library test suite covering `shopStore` (actions, persistence, resilience to corrupted `localStorage` JSON), selectors, UI components, `CartUiContext`, and `ThemeContext` (including `prefers-color-scheme` fallback and `localStorage` sync).

### Coverage

- Overall v8 coverage: **97.26%** Stmts / **93.75%** Branch / **98.5%** Funcs / **96.99%** Lines.

### 2026-12-28 — Feature 9: End-to-end tests (Playwright)

#### Added

- Playwright E2E specs in `e2e/` covering add to cart, quantity updates, cart persistence across reloads/navigation, and theme toggle persistence.
- Verified headless execution against the production build (`pnpm build && pnpm preview`).
