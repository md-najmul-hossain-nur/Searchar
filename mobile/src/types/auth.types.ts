export type UserRole = 'user' | 'volunteer' | 'policeman' | 'contributor';

export interface AuthUser {
  id: number;
  role: UserRole;
  full_name: string;
  email: string | null;
  mobile: string | null;
  profile_photo: string | null;
}

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
}

export interface LoginPayload {
  identifier: string;
  password: string;
  fcm_token?: string;
}

export interface RegisterPayload {
  full_name: string;
  email?: string;
  mobile?: string;
  password: string;
  role?: string;
  fcm_token?: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  user: AuthUser;
}
