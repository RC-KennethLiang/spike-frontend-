"use client";

import { useTenant } from "@/context/TenantContext";

export default function TenantHeader() {
  const { subdomain, organisationName, isMultiTenant } = useTenant();

  if (!isMultiTenant) {
    return null; // Don't show anything for the main admin portal
  }

  return (
    <div className="border-b border-gray-200 bg-blue-50 px-4 py-3 dark:border-gray-700 dark:bg-blue-900/20">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-semibold text-white">
          {subdomain?.[0]?.toUpperCase() || 'T'}
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            {organisationName || subdomain || 'Organisation'}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {subdomain}.lvh.me
          </p>
        </div>
        <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800 dark:bg-green-900 dark:text-green-200">
          Active
        </span>
      </div>
    </div>
  );
}

