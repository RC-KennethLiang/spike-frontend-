import { Metadata } from "next";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import UserTable from "@/components/users/UserTable";

export const metadata: Metadata = {
  title: "Users | Admin Portal",
  description: "Manage users in the system",
};

export default function UsersPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Users" />
      <UserTable />
    </div>
  );
}

