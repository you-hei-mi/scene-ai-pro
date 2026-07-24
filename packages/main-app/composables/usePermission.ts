import type { IPermission } from "@scene-ai/shared-types";

export function usePermission() {
  const { user } = useAuth();

  const permissions = computed<IPermission[]>(() => {
    const perms = user.value?.role?.permissions;
    return Array.isArray(perms) ? perms : [];
  });

  function can(action: string, resource?: string): boolean {
    if (!user.value) return false;
    // SuperAdmin can do anything
    if (user.value.role?.name === "SuperAdmin") return true;

    const [actionCategory] = action.split(":");
    const res = resource ?? actionCategory;

    // Check for DENY first
    const deny = permissions.value.find(
      (p) => p.action === action && p.resource === res && p.effect === "DENY"
    );
    if (deny) return false;

    // Check for ALLOW
    const allow = permissions.value.find(
      (p) => p.action === action && p.resource === res && p.effect === "ALLOW"
    );
    return !!allow;
  }

  return { permissions, can };
}
