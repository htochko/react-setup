# Decision log — Mini-shop (Task 3)

## [Unreleased] - 2026-12-26

### Added

- Selected **Zustand** as the global state library for the Mini-shop (`state-management_htochko` branch).
- Documented domain catalog adaptation (20 downloadable Scrum/Agile printable products with `rating` metadata preserved).

### Decisions & Rationale

- **State library (Zustand vs Redux Toolkit):** Chose Zustand for lower boilerplate, direct selector subscriptions, and lighter store setup. Pairs naturally with **TanStack Query** in Task 4 for server/async caching without duplicating reducer ceremony.
- **Context vs Store:** Kept `ThemeContext` (light/dark theme, DOM attribute toggled only inside `useEffect`) in React Context because theme changes rarely and broadcasts broadly. Kept `products` and `cart` (with `localStorage` persistence and selective selectors) in Zustand to avoid unnecessary re-renders on frequent updates.
- **Code quality guardrails:** Added explicit type annotations on exported constants/functions (mentor requirement) and target keeping functions under 50 lines.
