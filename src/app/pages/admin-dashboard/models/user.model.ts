export interface UserResponse {
  success: boolean;
  message: string;
  data: User[];
  total: number;
  page: number;
  totalPages: number;
}
export interface UserResponseAdmin {
  success: boolean;
  message: string;
  data: UserAdmin[];
  total: number;
  page: number;
  totalPages: number;
}

export interface User {
  id: string;
  email: string;
  emailVerifiedAt: string | null;  // ISO date ou null
  displayName: string;
  country: string;
  isBlock: boolean;
  createdAt: string;               // ISO date
  updatedAt: string;               // ISO date
  last_processus_bonus: string | null; // ISO date ou null
  pack_purchases: any[];           // à préciser si tu connais la structure
  user_rewards: any[];             // idem
  wallet: Wallet[];
}


export interface UserAdmin {
  id: number;
  username: string;
  email: string;
  role:"superadmin" | "admin" | "manager" | "viewer"  // ou 'superadmin' | 'admin' | 'user' si tu veux restreindre
  isActive: boolean;
  created_at: string; // format ISO string (ex: "2025-10-03T16:42:45.000Z")
}


// export interface AdminUser {
//   id: number;
//   username: string;
//   email: string;
//   role: string;
//   isActive: boolean;
// }

export interface Wallet {
  id: string;
  address: string;
  userId: string;
  isPrimary: boolean;
  createdAt: string;               // ISO date
}

export type PaginatedUsers = UserResponse;
