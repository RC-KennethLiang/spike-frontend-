import { Organisation, OrganisationFormData, OrganisationsResponse } from '@/types/organisation';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// Helper to get auth headers (you may need to adjust based on your auth implementation)
const getAuthHeaders = () => {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

export const organisationsApi = {
  // List organisations
  list: async (params?: {
    include_deleted?: boolean;
    status?: string;
    page?: number;
    per_page?: number;
  }): Promise<OrganisationsResponse> => {
    const queryParams = new URLSearchParams();
    
    if (params?.include_deleted) queryParams.append('include_deleted', 'true');
    if (params?.status) queryParams.append('status', params.status);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.per_page) queryParams.append('per_page', params.per_page.toString());
    
    // Add trailing slash to prevent Rails 308 redirect
    const url = `${API_BASE_URL}/api/organisations/${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    
    const response = await fetch(url, {
      headers: getAuthHeaders(),
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch organisations');
    }
    
    return response.json();
  },

  // Get single organisation
  get: async (id: string, include_deleted = false): Promise<Organisation> => {
    const queryParams = include_deleted ? '?include_deleted=true' : '';
    // Add trailing slash
    const response = await fetch(
      `${API_BASE_URL}/api/organisations/${id}/${queryParams}`,
      {
        headers: getAuthHeaders(),
      }
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch organisation');
    }
    
    return response.json();
  },

  // Create organisation
  create: async (data: OrganisationFormData): Promise<Organisation> => {
    // Add trailing slash to prevent Rails 308 redirect
    const response = await fetch(`${API_BASE_URL}/api/organisations/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ organisation: data }),
    });
    
    if (!response.ok) {
      // Try to parse as JSON, fallback to text
      const contentType = response.headers.get('content-type');
      if (contentType?.includes('application/json')) {
        const error = await response.json();
        throw new Error(error.errors?.join(', ') || 'Failed to create organisation');
      } else {
        const text = await response.text();
        console.error('Server returned HTML:', text.substring(0, 200));
        throw new Error(`Server error: ${response.status}. Check browser console for details.`);
      }
    }
    
    return response.json();
  },

  // Update organisation
  update: async (id: string, data: Partial<OrganisationFormData>): Promise<Organisation> => {
    // Add trailing slash
    const response = await fetch(`${API_BASE_URL}/api/organisations/${id}/`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ organisation: data }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.errors?.join(', ') || 'Failed to update organisation');
    }
    
    return response.json();
  },

  // Delete organisation (soft delete)
  delete: async (id: string): Promise<{ message: string; organisation: Organisation }> => {
    // Add trailing slash
    const response = await fetch(`${API_BASE_URL}/api/organisations/${id}/`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete organisation');
    }
    
    return response.json();
  },

  // Restore organisation
  restore: async (id: string): Promise<{ message: string; organisation: Organisation }> => {
    // Add trailing slash
    const response = await fetch(`${API_BASE_URL}/api/organisations/${id}/restore/`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.errors || 'Failed to restore organisation');
    }
    
    return response.json();
  },
};

