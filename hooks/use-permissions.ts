import type { Permission } from "@/constants";
import { hasPermission } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";

export function usePermissions() {
  const user = useAppSelector((state) => state.auth.user);

  const can = (permission: Permission): boolean =>
    hasPermission(user?.role, permission);

  return {
    role: user?.role ?? null,
    isAdmin: user?.role === "admin",
    isProjectManager: user?.role === "project_manager",
    isTeamMember: user?.role === "team_member",
    can,
  };
}
