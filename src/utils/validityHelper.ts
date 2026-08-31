/**
 * Precise Expiry and Validity Period Calculation for CA Courses
 * Supports Months, Days, Exam Attempts, and Unlimited validity formats.
 */

export function calculateExpiryDate(activationDateStr: string, validityStr: string): string | undefined {
  if (!activationDateStr || !validityStr) return undefined;

  const activationDate = new Date(activationDateStr);
  if (isNaN(activationDate.getTime())) return undefined;

  const normalized = validityStr.toLowerCase().trim();

  // Unlimited / Lifetime
  if (normalized.includes('unlimited') || normalized.includes('lifetime') || normalized.includes('passing')) {
    return undefined;
  }

  // Months (e.g., "12 Months", "6 Months", "9 Months", "18 Months", "24 Months")
  const monthsMatch = normalized.match(/(\d+)\s*month/);
  if (monthsMatch && monthsMatch[1]) {
    const months = parseInt(monthsMatch[1], 10);
    const expiry = new Date(activationDate);
    expiry.setMonth(expiry.getMonth() + months);
    return expiry.toISOString();
  }

  // Days (e.g., "180 Days", "365 Days", "90 Days")
  const daysMatch = normalized.match(/(\d+)\s*day/);
  if (daysMatch && daysMatch[1]) {
    const days = parseInt(daysMatch[1], 10);
    const expiry = new Date(activationDate);
    expiry.setDate(expiry.getDate() + days);
    return expiry.toISOString();
  }

  // Exam Attempt (e.g., "May 2026", "Nov 2026", "May 2027", "Nov 2027", "Till Exam")
  if (normalized.includes('may 2026')) {
    return new Date('2026-05-31T23:59:59.000Z').toISOString();
  }
  if (normalized.includes('nov 2026') || normalized.includes('november 2026')) {
    return new Date('2026-11-30T23:59:59.000Z').toISOString();
  }
  if (normalized.includes('may 2027')) {
    return new Date('2027-05-31T23:59:59.000Z').toISOString();
  }
  if (normalized.includes('nov 2027') || normalized.includes('november 2027')) {
    return new Date('2027-11-30T23:59:59.000Z').toISOString();
  }

  // Default fallback: 12 months from activation
  const defaultExpiry = new Date(activationDate);
  defaultExpiry.setMonth(defaultExpiry.getMonth() + 12);
  return defaultExpiry.toISOString();
}

export function isCourseExpired(expiryDateStr?: string): boolean {
  if (!expiryDateStr) return false;
  const expiry = new Date(expiryDateStr).getTime();
  return !isNaN(expiry) && Date.now() > expiry;
}

export function getDaysRemaining(expiryDateStr?: string): number | null {
  if (!expiryDateStr) return null;
  const expiry = new Date(expiryDateStr).getTime();
  if (isNaN(expiry)) return null;
  const diff = expiry - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}
