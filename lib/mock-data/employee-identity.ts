import { branches, employees } from "./branches"
import type { Branch, Employee } from "./types"

export const currentEmployeeId = "EMP-1001"

export interface EmployeeIdentity {
  employee: Employee | null
  assignedBranch: Branch | null
  assignedBranchId: string | null
  error: string | null
}

export function resolveCurrentEmployeeIdentity(): EmployeeIdentity {
  const employee =
    employees.find((candidate) => candidate.id === currentEmployeeId) ?? null

  if (!employee) {
    return {
      employee: null,
      assignedBranch: null,
      assignedBranchId: null,
      error: `Mock employee ${currentEmployeeId} could not be resolved.`,
    }
  }

  const assignedBranch =
    branches.find((branch) => branch.id === employee.branchId) ?? null

  if (!assignedBranch) {
    return {
      employee,
      assignedBranch: null,
      assignedBranchId: employee.branchId,
      error: `Assigned branch ${employee.branchId} could not be resolved.`,
    }
  }

  return {
    employee,
    assignedBranch,
    assignedBranchId: assignedBranch.id,
    error: null,
  }
}
