/**
 * Formats a Date or ISO-like string into a local `YYYY-MM-DDTHH:mm` string
 * suitable for `<input type="datetime-local">`, avoiding UTC conversion via `toISOString()`.
 */
export function toLocalInputValue(value?: string | Date | null): string {
  if (!value) {
    return '';
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Normalizes a `datetime-local` input value (`YYYY-MM-DDTHH:mm`) to `YYYY-MM-DDTHH:mm:00`
 * for Spring `LocalDateTime` deserialization.
 */
export function fromLocalInputValue(value?: string | null): string {
  if (!value) {
    return '';
  }
  return value.length === 16 ? `${value}:00` : value;
}
