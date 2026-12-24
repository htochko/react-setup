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

## Feature 2 - 2026-12-18

### Added

- Code-based routing with TanStack Router (`src/router.tsx`) using `import.meta.env.BASE_URL` for GitHub Pages compatibility.
- Root layout with navigation links, `<Outlet />`, and a 404 fallback handler.
- Nested route architecture: `/` (redirects to `/characters`), `/about`, `/characters`, and `/characters/$characterId`.
- Typed URL search parameter validation (`validateSearch`) on `/characters` for `page` and `search`, synced with pagination and search controls in `CharactersPage`.
- Integration test in `src/App.test.tsx` verifying async redirection from `/` to `/characters` without error screens.

### Changed

- Updated `CharactersPage` to read child route parameters via `useParams({ strict: false })` for dynamic headings and highlight the active character link via `activeProps`.

## Feature 3 - 2026-12-19

### Added

- The list page shows items and pagination controls (visible after data loads).
- The current page is reflected in the URL and always matches the visible page.
- Changing the search resets the page to 1 and updates the URL.
- Primitive loaders

## Feature 4 - 2026-12-20

### Added

- Extracted imput search
- Clicking an item opens a detail view (route with a param) beside the list, rendered via Outlet.
- A loading indicator shows while details load; a close control hides them.
- On first load no item is selected. The URL reflects page + selected item.

## Feature 5 - 2026-12-20

### Added

- As A search control filters results and is reflected in the URL already implemented in Feature 2 and 3 component HighlightMatch added

## Feature 6 - 2026-12-20

### Added

- An About page with author info and a link to the RS School React course, reachable via a nav link.

## Feature 7 - 2026-12-20

### Added

- Any unknown route shows a 404 page with a clear message and a link back to the app. Works on localhost.

## Feature 8 - 2026-12-20

### Added

- Vitest + RTL tests covering routing, pagination, and the detail view. Network mocked. Coverage ≥80% as per the thresholds.

## Feature 9: End-to-end tests - 2026-12-20

### Added

- Playwright E2E specs in `e2e/` cover the key user journeys: paginating the list, opening and closing adetail view, searching, and hitting a 404. Tests run against the built app (`pnpm build && pnpm preview`) and pass headlessly.

## 2026-12-21

### Added

- Basic styles applied

## Updates based on reviewer feedback - 2026-12-23

### Added

- display Not found error if no matched records returned from api
- fixed: switching to page 1 on page reload, - now page same as before
