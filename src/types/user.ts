export interface UserMetadata {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  phone?: string;
  address?: string;
  created_at: Date;
  updated_at: Date;
}

export interface User {
  id: number;
  email: string;
  username: string;
  created_at: Date;
  updated_at: Date;
  metadata?: UserMetadata;
}

export interface UserWithMetadata extends User {
  metadata: UserMetadata;
}
