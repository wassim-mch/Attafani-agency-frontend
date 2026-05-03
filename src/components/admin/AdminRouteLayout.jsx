import { Outlet } from "react-router-dom";
import AdminLayout from "./AdminLayout";

export default function AdminRouteLayout() {
  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}