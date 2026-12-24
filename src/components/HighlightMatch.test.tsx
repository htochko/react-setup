// src/components/Highlight.test.tsx
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HighlightMatch } from './HighlightMatch';

describe('HighlightMatch', () => {
  it('puts matching query substrings into <mark> tags', () => {
    const { container } = render(<HighlightMatch text="machupicchu Picollo pig" query="Pic" />);

    const marks = container.querySelectorAll('mark');
    expect(marks).toHaveLength(2);
    expect(marks[0]).toHaveTextContent('pic');
    expect(marks[1]).toHaveTextContent('Pic');
  });
});
