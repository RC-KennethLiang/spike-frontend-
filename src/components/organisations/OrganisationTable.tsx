"use client";

import { useState, useEffect, useCallback } from "react";
import { Organisation } from "@/types/organisation";
import { organisationsApi } from "@/lib/api/organisations";
import AddOrganisationModal from "./AddOrganisationModal";
import EditOrganisationModal from "./EditOrganisationModal";

export default function OrganisationTable() {
  const [organisations, setOrganisations] = useState<Organisation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingOrganisation, setEditingOrganisation] = useState<Organisation | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadOrganisations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await organisationsApi.list({
        page,
        per_page: 10,
      });
      setOrganisations(data.organisations);
      setTotalPages(data.meta.total_pages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load organisations");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadOrganisations();
  }, [loadOrganisations]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this organisation?")) return;

    try {
      await organisationsApi.delete(id);
      loadOrganisations();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete organisation");
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "inactive":
        return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
      case "suspended":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case "archived":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading && organisations.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-10 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="text-center">Loading organisations...</div>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        {/* Header */}
        <div className="border-b border-gray-200 px-7 py-6 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white">
                Organisations
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Manage organisations in the system
              </p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add Organisation
            </button>
          </div>

        </div>

        {/* Error Message */}
        {error && (
          <div className="mx-7 mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-white/[0.02]">
              <tr>
                <th className="px-7 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Name
                </th>
                <th className="px-7 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Subdomain
                </th>
                <th className="px-7 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Status
                </th>
                <th className="px-7 py-4 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Created
                </th>
                <th className="px-7 py-4 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {organisations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-7 py-10 text-center text-gray-500 dark:text-gray-400">
                    No organisations found. Create your first organisation to get started.
                  </td>
                </tr>
              ) : (
                organisations.map((org) => (
                  <tr
                    key={org.id}
                    className="hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-7 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {org.name}
                        </span>
                        {org.description && (
                          <span className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {org.description}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-7 py-4">
                      {org.subdomain ? (
                        <code className="rounded bg-gray-100 px-2 py-1 text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                          {org.subdomain}
                        </code>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-7 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(
                          org.status
                        )}`}
                      >
                        {org.status}
                      </span>
                    </td>
                    <td className="px-7 py-4 text-sm text-gray-500 dark:text-gray-400">
                      {new Date(org.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-7 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setEditingOrganisation(org)}
                          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(org.id)}
                          className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-4 focus:ring-red-200 dark:border-red-600 dark:bg-gray-800 dark:text-red-400 dark:hover:bg-red-900/20"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="border-t border-gray-200 px-7 py-4 dark:border-gray-800">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
              >
                Previous
              </button>
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <AddOrganisationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => {
          setIsAddModalOpen(false);
          loadOrganisations();
        }}
      />

      {editingOrganisation && (
        <EditOrganisationModal
          isOpen={true}
          organisation={editingOrganisation}
          onClose={() => setEditingOrganisation(null)}
          onSuccess={() => {
            setEditingOrganisation(null);
            loadOrganisations();
          }}
        />
      )}
    </>
  );
}

