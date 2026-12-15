// src/utils/dateFormat.ts
export function formatFetchedAt(timestamp: number): string {
  // Normalize Unix seconds to milliseconds if needed
  const ms = timestamp < 1_000_000_000_000 ? timestamp * 1000 : timestamp;
  const date = new Date(ms);

  if (Number.isNaN(date.getTime())) {
    return String(timestamp);
  }

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function isToday(timestamp?: number): boolean {
  if (!timestamp) {
    return false;
  }

  const target = new Date(timestamp);
  const now = new Date();

  return (
    target.getFullYear() === now.getFullYear() &&
    target.getMonth() === now.getMonth() &&
    target.getDate() === now.getDate()
  );
}
