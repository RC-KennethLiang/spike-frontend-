"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface TenantContextType {
  subdomain: string | null;
  organisationId: string | null;
  organisationName: string | null;
  setTenant: (subdomain: string | null, organisationId?: string | null, organisationName?: string | null) => void;
  isMultiTenant: boolean;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const [subdomain, setSubdomain] = useState<string | null>(null);
  const [organisationId, setOrganisationId] = useState<string | null>(null);
  const [organisationName, setOrganisationName] = useState<string | null>(null);

  useEffect(() => {
    // Get subdomain from cookie (set by middleware)
    const cookies = document.cookie.split(';');
    const subdomainCookie = cookies.find(c => c.trim().startsWith('subdomain='));
    
    if (subdomainCookie) {
      const subdomainValue = subdomainCookie.split('=')[1];
      if (subdomainValue && subdomainValue !== '') {
        setSubdomain(subdomainValue);
      }
    }
  }, []);

  const setTenant = (
    newSubdomain: string | null,
    newOrganisationId?: string | null,
    newOrganisationName?: string | null
  ) => {
    setSubdomain(newSubdomain);
    if (newOrganisationId !== undefined) setOrganisationId(newOrganisationId);
    if (newOrganisationName !== undefined) setOrganisationName(newOrganisationName);
  };

  const isMultiTenant = subdomain !== null && subdomain !== '';

  return (
    <TenantContext.Provider
      value={{
        subdomain,
        organisationId,
        organisationName,
        setTenant,
        isMultiTenant,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error("useTenant must be used within a TenantProvider");
  }
  return context;
}

