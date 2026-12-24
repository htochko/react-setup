// src/pages/not-found/NotFoundPage.tsx
import { Link } from '@tanstack/react-router';

export function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-heading">
      <h1 id="not-found-heading">404 — Page Not Found</h1>
      <p>The page you requested does not exist or may have moved.</p>
      <Link to="/characters" search={{ page: 1 }}>
        Back to Characters
      </Link>
    </section>
  );
}
