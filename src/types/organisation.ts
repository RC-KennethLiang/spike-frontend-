export interface Organisation {
  id: string;
  name: string;
  description: string | null;
  subdomain: string | null;
  status: 'active' | 'inactive' | 'suspended' | 'archived';
  discarded_at: string | null;
  created_at: string;
  updated_at: string;
  active?: boolean;
  deleted?: boolean;
  microsoft_tenant_id?: string | null;
}

export interface OrganisationFormData {
  name: string;
  description?: string;
  subdomain?: string;
  status?: 'active' | 'inactive' | 'suspended' | 'archived';
}

export interface OrganisationsResponse {
  organisations: Organisation[];
  meta: {
    current_page: number;
    total_pages: number;
    total_count: number;
  };
}

