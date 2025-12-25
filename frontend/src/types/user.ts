export interface User {
  id?: string;
  email: string;
  password: string; // Hashed in database
  name: string;
  role: 'super_admin' | 'admin' | 'user';
  createdAt?: string;
  updatedAt?: string;
}

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'admin' | 'user';
  createdAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role?: 'super_admin' | 'admin' | 'user';
}

export interface AuthResponse {
  user: UserResponse;
  token: string;
}

