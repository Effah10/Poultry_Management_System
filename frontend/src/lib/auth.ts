// Authentication utilities for the Poultry Farm Management System

export interface User {
  email: string;
  role: 'super_admin' | 'admin' | 'user';
  name?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}

// Mock authentication functions
export const authUtils = {
  // Check if user is authenticated
  isAuthenticated(): boolean {
    if (typeof window === 'undefined') return false;
    const token = localStorage.getItem('authToken');
    return !!token;
  },

  // Get current user data
  getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    
    const email = localStorage.getItem('userEmail');
    const role = localStorage.getItem('userRole') as User['role'] || 'user';
    
    if (!email) return null;
    
    return {
      email,
      role,
      name: localStorage.getItem('userName') || undefined
    };
  },

  // Get authentication token
  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('authToken');
  },

  // Login user (mock implementation)
  login(email: string, password: string): Promise<AuthState> {
    return new Promise((resolve, reject) => {
      // Simulate API call delay
      setTimeout(() => {
        // Mock validation - accept any valid email/password
        if (email && password) {
          const token = `mock_token_${Date.now()}`;
          const user: User = {
            email,
            role: 'admin', // Default role for mock
            name: email.split('@')[0] // Use email prefix as name
          };

          // Store in localStorage
          localStorage.setItem('authToken', token);
          localStorage.setItem('userEmail', email);
          localStorage.setItem('userRole', user.role);
          localStorage.setItem('userName', user.name);

          resolve({
            isAuthenticated: true,
            user,
            token
          });
        } else {
          reject(new Error('Invalid credentials'));
        }
      }, 1000);
    });
  },

  // Logout user
  logout(): void {
    if (typeof window === 'undefined') return;
    
    // Clear localStorage
    localStorage.removeItem('authToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userProfile');
    
    // Clear sessionStorage as well for complete cleanup
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('userEmail');
    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('userName');
    sessionStorage.removeItem('userProfile');
    
    // Dispatch storage event to notify other components
    window.dispatchEvent(new Event('storage'));
  },

  // Get full auth state
  getAuthState(): AuthState {
    const isAuthenticated = this.isAuthenticated();
    const user = this.getCurrentUser();
    const token = this.getToken();

    return {
      isAuthenticated,
      user,
      token
    };
  }
};

// Role-based access control helpers
export const hasRole = (requiredRole: User['role'], userRole?: User['role']): boolean => {
  if (!userRole) return false;
  
  const roleHierarchy = {
    'user': 1,
    'admin': 2,
    'super_admin': 3
  };
  
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
};

// Route protection helper
export const requireAuth = (requiredRole: User['role'] = 'user') => {
  return (user: User | null): boolean => {
    if (!user) return false;
    return hasRole(requiredRole, user.role);
  };
};
