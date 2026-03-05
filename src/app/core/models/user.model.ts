export type UserRole = 'ADMIN' | 'USER';

export interface User {
  id: number;
  username: string;
  role: UserRole;
  createdAt: string;
}

export interface CreateUserRequest {
  username: string;
  password: string;
  role: UserRole;
}
