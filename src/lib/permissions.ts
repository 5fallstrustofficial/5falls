import type { PermissionAction, PermissionAreaKey, RolePermissions } from "@/types/portal";

interface PermissionSubject {
  role: "admin" | "member";
  permissions?: Partial<RolePermissions>;
}

/** Admins can do everything; everyone else needs the permission on their role. */
export function can(
  subject: PermissionSubject,
  area: PermissionAreaKey,
  action: PermissionAction
): boolean {
  return subject.role === "admin" || Boolean(subject.permissions?.[area]?.[action]);
}

export function canViewPeople(subject: PermissionSubject): boolean {
  return can(subject, "people", "view") || can(subject, "verification", "view");
}
