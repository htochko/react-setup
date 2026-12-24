// /src/pages/about/AboutPage.tsx
export function AboutPage() {
  return (
    <section aria-labelledby="about-heading">
      <h1 id="about-heading">About</h1>
      <section aria-labelledby="author-heading">
        <h2 id="author-heading">Author</h2>
        <p>
          Built by <strong>htochko</strong> as a React + TypeScript + TanStack Router routing
          practice app.
        </p>
        <ul>
          <li>
            <a href="https://github.com/htochko">github</a>
          </li>
          <li>
            <a href="https://www.linkedin.com/in/htochko-webdev">linkedIn</a>
          </li>
        </ul>
      </section>
      <p>
        Course:{' React 2026 Q4 '}
        <a href="https://rs.school/courses/reactjs" target="_blank" rel="noopener noreferrer">
          RS School React Course
        </a>
      </p>
    </section>
  );
}
