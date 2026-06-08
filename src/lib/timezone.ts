import { toZonedTime, fromZonedTime, formatInTimeZone } from 'date-fns-tz';

/**
 * Converts a UTC date (or date string) to a local representation in the target timezone.
 */
export function convertUTCToLocal(date: Date | string | number, tz: string): Date {
  return toZonedTime(date, tz);
}

/**
 * Converts a local date (or date string) representation in the target timezone to a UTC Date.
 */
export function convertLocalToUTC(date: Date | string | number, tz: string): Date {
  return fromZonedTime(date, tz);
}

/**
 * Formats a date in the target timezone.
 */
export function formatInTimezone(date: Date | string | number, tz: string, formatStr: string): string {
  return formatInTimeZone(date, tz, formatStr);
}

/**
 * Resolves the browser's current timezone.
 */
export function getBrowserTimezone(): string {
  if (typeof window !== 'undefined' && window.Intl) {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  }
  return 'UTC';
}
