import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { Metadata } from "next";
import OrganisationTable from "@/components/organisations/OrganisationTable";

export const metadata: Metadata = {
  title: "Organisations | Operator Admin Portal",
  description: "Manage organisations in the Operator Admin Portal",
};

export default function OrganisationsPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Organisations" />
      <OrganisationTable />
    </div>
  );
}
