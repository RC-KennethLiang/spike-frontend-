export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  name?: string;
  display_name: string;
  organisation_id?: string;
  organisation?: {
    id: string;
    name: string;
    subdomain?: string;
    status?: string;
  };
  provider?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateUserData {
  email: string;
  first_name: string;
  last_name: string;
  name?: string;
  organisation_id?: string;
  password?: string;
}

export interface UpdateUserData {
  email?: string;
  first_name?: string;
  last_name?: string;
  name?: string;
  organisation_id?: string;
  password?: string;
}

export interface UsersListResponse {
  users: User[];
  meta: {
    current_page: number;
    total_pages: number;
    total_count: number;
  };
}

