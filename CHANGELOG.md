# Decision log — Character Catalog (Task 2)

## Feature 1 - 2026-12-18

### Added

- **Project setup (Feature 1):** Configured Vite (`react-ts`), Oxlint, Oxfmt, and Husky pre-commit hooks.
- **Strict TypeScript:** Enabled `strict: true` and `noImplicitAny: true`; enforced zero `any`, `@ts-ignore`, and unsafe type assertions (`as`).

### Architectural Decisions

- **Router selection:** Selected **TanStack Router** over React Router for end-to-end type safety of route parameters and search state (`validateSearch`), built-in code splitting / lazy loading, and `beforeLoad` support for future auth/role guards. Trade-off: steeper learning curve and fewer introductory examples compared to React Router.
- **Layout & master-detail pattern:** Planned nested routing with `<Outlet />` so the detail view renders beside the list without unmounting it, preserving scroll position and search/pagination state.
- **URL schema:** Canonical query parameters for pagination and search (e.g. `?page=1` by default; changing search resets `page` to `1`; invalid page values normalize with `replace`).
- **E2E testing strategy:** Playwright tests in `e2e/` run against the production build (`pnpm build && pnpm preview`) covering pagination, search, opening/closing details, and 404 handling.

### AI Usage

- Used an AI assistant to compare React Router vs. TanStack Router trade-offs (modes, `validateSearch`, lazy loading, `Outlet`, and `401`/`403` guard patterns) and to verify the Feature 1 setup checklist. Final architectural choices and TypeScript configuration updates were reviewed and applied independently. No sensitive data was shared.
