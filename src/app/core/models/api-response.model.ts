export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
  timestamp?: string;
}

export interface LoginResponse {
  success: boolean;
  user?: User;
  token?: string;
  message?: string;
}

export interface User {
  id: number;
  email: string;
  name?: string;
  role: 'admin' | 'user';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VerifyCodeResponse {
  success: boolean;
  message?: string;
  isValid: boolean;
}

export interface NavigationState {
  email?: string;
  fromLogin?: boolean;
  timestamp?: number;
}

export interface ErrorResponse {
  success: false;
  message: string;
  errors?: string[];
  statusCode?: number;
}
