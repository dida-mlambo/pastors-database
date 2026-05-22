import type { AppRole } from "@/types/database";

export const MANAGE_ROLES: AppRole[] = ["super_admin", "admin", "secretary"];

export function canManagePastorData(role: string | null | undefined): boolean {
  return MANAGE_ROLES.includes(role as AppRole);
}
