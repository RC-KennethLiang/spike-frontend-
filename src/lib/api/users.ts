import type { User, CreateUserData, UpdateUserData, UsersListResponse } from "@/types/user";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function getAuthHeaders(): HeadersInit {
  return {
    "Content-Type": "application/json",
    // Add authentication headers here when ready
  };
}

export const usersApi = {
  // List all users
  async list(params?: {
    page?: number;
    per_page?: number;
    organisation_id?: string;
    search?: string;
  }): Promise<UsersListResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set("page", params.page.toString());
    if (params?.per_page) queryParams.set("per_page", params.per_page.toString());
    if (params?.organisation_id) queryParams.set("organisation_id", params.organisation_id);
    if (params?.search) queryParams.set("search", params.search);

    const url = `${API_BASE_URL}/api/users/?${queryParams.toString()}`;
    const response = await fetch(url, {
      method: "GET",
      headers: getAuthHeaders(),
      redirect: 'follow',
    });

    if (!response.ok) {
      const contentType = response.headers.get("content-type");
      if (contentType?.includes("text/html")) {
        const html = await response.text();
        console.error("Received HTML instead of JSON:", html.substring(0, 200));
        throw new Error(`Server error: ${response.status}. Check browser console for details.`);
      }
      throw new Error(`Failed to fetch users: ${response.statusText}`);
    }

    return response.json();
  },

  // Get a single user
  async get(id: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/api/users/${id}/`, {
      method: "GET",
      headers: getAuthHeaders(),
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch user: ${response.statusText}`);
    }

    return response.json();
  },

  // Create a new user
  async create(data: CreateUserData): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/api/users/`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ user: data }),
      redirect: 'follow',
    });

    if (!response.ok) {
      const contentType = response.headers.get("content-type");
      if (contentType?.includes("text/html")) {
        const html = await response.text();
        console.error("Received HTML instead of JSON:", html.substring(0, 200));
        throw new Error(`Server error: ${response.status}. Check browser console for details.`);
      }
      
      const error = await response.json();
      throw new Error(error.errors?.join(", ") || "Failed to create user");
    }

    return response.json();
  },

  // Update a user
  async update(id: string, data: UpdateUserData): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/api/users/${id}/`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ user: data }),
      redirect: 'follow',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.errors?.join(", ") || "Failed to update user");
    }

    return response.json();
  },

  // Delete a user
  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/users/${id}/`, {
      method: "DELETE",
      headers: getAuthHeaders(),
      redirect: 'follow',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.errors?.join(", ") || "Failed to delete user");
    }
  },
};

