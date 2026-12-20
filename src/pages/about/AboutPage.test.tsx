import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AboutPage } from './AboutPage';

describe('AboutPage', () => {
  it('renders a link to the RS School React course', () => {
    render(<AboutPage />);

    expect(screen.getByRole('link', { name: /RS School/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /RS School/iu })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
    const authorSection = screen.getByRole('region', { name: /author/iu });
    expect(authorSection).toBeInTheDocument();
    expect(authorSection).toHaveTextContent(/htochko/iu);
  });
});
