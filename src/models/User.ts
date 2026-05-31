// src/models/User.ts
export interface User {
  id: number;
  name: string;
  phone: string;
}

export interface CreateUserRequest {
  name: string;
  phone: string;
}

export interface UpdateUserRequest {
  name?: string;
  phone?: string;
}