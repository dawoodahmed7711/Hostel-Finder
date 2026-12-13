import { redirect } from "next/navigation";
import {
  getAuthenticatedUser,
  requireHostelOwner,
  requireRegularUser,
} from "@/helpers/auth";

export default async function DashboardLayout({ children }) {
  const user = await getAuthenticatedUser();

  if (requireHostelOwner(user)) {
    redirect("/owner");
  }
  if (!requireRegularUser(user)) {
    redirect("/login");
  }

  return children;
}
