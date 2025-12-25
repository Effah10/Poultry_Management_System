/**
 * Utility functions for consistent date formatting across the application
 * This helps prevent hydration mismatches between server and client
 */

/**
 * Formats a date string to a consistent format (MM/DD/YYYY)
 * Uses explicit locale and options to ensure server/client consistency
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

/**
 * Formats a date string to a more readable format (Month DD, YYYY)
 */
export function formatDateReadable(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Formats a date string to ISO format (YYYY-MM-DD)
 */
export function formatDateISO(dateString: string): string {
  return new Date(dateString).toISOString().split('T')[0];
}
