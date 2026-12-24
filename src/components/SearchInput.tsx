// src/components/SearchInput.tsx
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

export const MIN_SEARCH_CHARS = 3;
const SEARCH_DEBOUNCE_MS = 300;

export type SearchInputHandle = {
  cancelPendingSearch: () => void;
};

export type SearchInputProps = {
  initialValue: string;
  onCommitSearch: (nextSearch: string | undefined) => void;
  placeholder?: string;
  itemsName?: string;
};

export const SearchInput = forwardRef<SearchInputHandle, SearchInputProps>(function SearchInput(
  { initialValue, onCommitSearch, itemsName = 'items' },
  ref,
) {
  const [draft, setDraft] = useState(initialValue);
  const timerRef = useRef<number | null>(null);
  const onCommitRef = useRef(onCommitSearch);

  useEffect(() => {
    onCommitRef.current = onCommitSearch;
  }, [onCommitSearch]);

  const cancelPendingSearch = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useImperativeHandle(ref, () => ({ cancelPendingSearch }), []);

  // Sync draft when external URL/search changes (e.g. Back/Forward or clear)
  const [syncedInitial, setSyncedInitial] = useState(initialValue);
  if (initialValue !== syncedInitial) {
    setSyncedInitial(initialValue);
    setDraft(initialValue);
  }

  useEffect(() => {
    cancelPendingSearch();

    const trimmed = draft.trim();
    if (trimmed.length > 0 && trimmed.length < MIN_SEARCH_CHARS) {
      return cancelPendingSearch;
    }

    const nextSearch = trimmed.length >= MIN_SEARCH_CHARS ? trimmed : undefined;
    if (nextSearch === initialValue) {
      return cancelPendingSearch;
    }

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onCommitRef.current(nextSearch);
    }, SEARCH_DEBOUNCE_MS);

    return cancelPendingSearch;
  }, [draft, initialValue]);

  return (
    <input
      type="search"
      value={draft}
      name="search"
      onChange={(e) => setDraft(e.target.value)}
      placeholder={`Search ${itemsName} (min ${MIN_SEARCH_CHARS} letters)...`}
      aria-label={`Search ${itemsName}`}
    />
  );
});
