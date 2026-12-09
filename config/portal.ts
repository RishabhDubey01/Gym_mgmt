import type { PortalRole } from "@/config/navigation"
import { resolveCurrentEmployeeIdentity } from "@/lib/mock-data"

const employeeIdentity = resolveCurrentEmployeeIdentity()

export interface PortalUser {
  name: string
  role: string
  email: string
}

export interface PortalMeta {
  brand: string
  product: string
  businessName: string
  portalLabel: string
  homeHref: string
  accountHref: string
  user: PortalUser
}

/**
 * Placeholder account data. Replace the `user` values with the authenticated
 * user when session management is wired up.
 */
export const portalByRole: Record<PortalRole, PortalMeta> = {
  owner: {
    brand: "GymFlow",
    product: "Gym Management",
    businessName: "Ironclad Fitness",
    portalLabel: "Owner Portal",
    homeHref: "/owner/dashboard",
    accountHref: "/owner/settings",
    user: {
      name: "Marcus Vance",
      role: "Gym Owner",
      email: "marcus.vance@ironcladfitness.com",
    },
  },
  employee: {
    brand: "GymFlow",
    product: "Gym Management",
    businessName:
      employeeIdentity.assignedBranch?.location ??
      "Assigned branch unavailable",
    portalLabel: "Employee Portal",
    homeHref: "/employee/dashboard",
    accountHref: "/employee/account",
    user: {
      name: employeeIdentity.employee?.name ?? "Employee unavailable",
      role: employeeIdentity.employee?.designation ?? "Employee",
      email:
        employeeIdentity.employee?.email ?? "employee@ironcladfitness.invalid",
    },
  },
}
