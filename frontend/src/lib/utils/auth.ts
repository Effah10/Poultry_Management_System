import { authUtils } from '../auth';

/**
 * Logout utility function
 * Clears authentication token and redirects to login page
 */
export function logout(): void {
  try {
    // Clear authentication token from localStorage
    localStorage.removeItem('authToken');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userProfile');
    
    // Clear sessionStorage as well for complete cleanup
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('userName');
    sessionStorage.removeItem('userEmail');
    sessionStorage.removeItem('userProfile');
    
    // Dispatch storage event to update auth state across components
    window.dispatchEvent(new Event('storage'));
    
    // Redirect to login page
    window.location.href = '/login';
  } catch (error) {
    console.error('Error during logout:', error);
    // Still redirect even if there's an error
    window.location.href = '/login';
  }
}

/**
 * Check if user is authenticated
 * @returns boolean indicating authentication status
 */
export function isAuthenticated(): boolean {
  return authUtils.isAuthenticated();
}

/**
 * Get current user data
 * @returns User object or null if not authenticated
 */
export function getCurrentUser() {
  return authUtils.getCurrentUser();
}
