import { fromLocalInputValue, toLocalInputValue } from './date-utils';

describe('date-utils', () => {
  it('toLocalInputValue formats local date without UTC shift', () => {
    const date = new Date(2026, 4, 15, 18, 30, 0); // May 15, 2026 18:30 local
    expect(toLocalInputValue(date)).toBe('2026-05-15T18:30');
  });

  it('toLocalInputValue returns empty string for invalid or empty values', () => {
    expect(toLocalInputValue('')).toBe('');
    expect(toLocalInputValue(null)).toBe('');
    expect(toLocalInputValue('not-a-date')).toBe('');
  });

  it('fromLocalInputValue appends seconds when missing', () => {
    expect(fromLocalInputValue('2026-05-15T18:30')).toBe('2026-05-15T18:30:00');
    expect(fromLocalInputValue('2026-05-15T18:30:00')).toBe('2026-05-15T18:30:00');
    expect(fromLocalInputValue('')).toBe('');
  });
});
