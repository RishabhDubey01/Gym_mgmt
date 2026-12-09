import {
  branches,
  branchDatasets,
  employees,
  members,
  payments,
} from "./branches"
import type {
  Branch,
  BranchDataset,
  BranchOption,
  Employee,
  Member,
} from "./types"

export function getBranch(branchId: string): Branch | undefined {
  return branches.find((branch) => branch.id === branchId)
}

export function getBranchDataset(branchId: string): BranchDataset | undefined {
  return branchDatasets.find((dataset) => dataset.branch.id === branchId)
}

export function getPaymentsByBranch(branchId: string) {
  return getBranchDataset(branchId)?.payments ?? []
}

export function getBranchLocation(branchId: string): string {
  return getBranch(branchId)?.location ?? branchId
}

export function getEmployee(employeeId: string): Employee | undefined {
  return employees.find((employee) => employee.id === employeeId)
}

export function getEmployeeName(employeeId: string): string {
  return getEmployee(employeeId)?.name ?? "Unassigned"
}

export function getBranchManagerName(branchId: string): string {
  const branch = getBranch(branchId)
  return branch ? getEmployeeName(branch.managerId) : "Unassigned"
}

export function getMembersByBranch(branchId: string): Member[] {
  return members.filter((member) => member.branchId === branchId)
}

export function getEmployeesByBranch(branchId: string): Employee[] {
  return employees.filter((employee) => employee.branchId === branchId)
}

export function getBranchOptions(branchIds: string[]): BranchOption[] {
  return Array.from(new Set(branchIds)).map((branchId) => ({
    id: branchId,
    label: getBranchLocation(branchId),
  }))
}

export function getOutstandingDue(member: Member): number {
  return Math.max(member.planFee - member.paidAmount, 0)
}

export interface FinancialKPIs {
  totalBilled: number
  amountCollected: number
  outstandingDues: number
  membersWithDues: number
}

/**
 * Approved financial definitions (Step 2B):
 * - totalBilled: sum of membership plan fees in scope.
 * - amountCollected: sum of successful payment amounts only
 *   (pending/failed payments never count as collected).
 * - outstandingDues: totalBilled - amountCollected. Expired members
 *   retain outstanding dues until paid, waived, or written off, so
 *   membership payment status is not filtered out here.
 * - The static branch.monthlyRevenue field is intentionally not used.
 * Omit branchId for the consolidated all-branches totals, which equal
 * the sum of the individual branch totals.
 */
export function getFinancialKPIs(branchId?: string): FinancialKPIs {
  const scopedMembers = branchId
    ? members.filter((member) => member.branchId === branchId)
    : members
  const scopedPayments = branchId
    ? payments.filter((payment) => payment.branchId === branchId)
    : payments

  const totalBilled = scopedMembers.reduce(
    (total, member) => total + member.planFee,
    0
  )
  const amountCollected = scopedPayments
    .filter((payment) => payment.status === "succeeded")
    .reduce((total, payment) => total + payment.amount, 0)

  return {
    totalBilled,
    amountCollected,
    outstandingDues: totalBilled - amountCollected,
    membersWithDues: scopedMembers.filter(
      (member) => getOutstandingDue(member) > 0
    ).length,
  }
}

export interface PaymentCollectionTrendPoint {
  month: string
  label: string
  amountCollected: number
}

const trendMonthNames = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const

/**
 * Successful payments grouped by month (from paidAt), in chronological
 * order. Months between the first and last successful payment in scope
 * with no collections are included as 0 so the trend stays continuous.
 */
export function getPaymentCollectionTrend(
  branchId?: string
): PaymentCollectionTrendPoint[] {
  const scopedPayments = (
    branchId
      ? payments.filter((payment) => payment.branchId === branchId)
      : payments
  ).filter((payment) => payment.status === "succeeded")

  if (scopedPayments.length === 0) {
    return []
  }

  const collectedByMonth = new Map<string, number>()
  for (const payment of scopedPayments) {
    const month = payment.paidAt.slice(0, 7)
    collectedByMonth.set(
      month,
      (collectedByMonth.get(month) ?? 0) + payment.amount
    )
  }

  const sortedMonths = [...collectedByMonth.keys()].sort()
  const [firstYear, firstMonth] = sortedMonths[0].split("-").map(Number)
  const [lastYear, lastMonth] = sortedMonths[
    sortedMonths.length - 1
  ]
    .split("-")
    .map(Number)

  const trend: PaymentCollectionTrendPoint[] = []
  let year = firstYear
  let monthIndex = firstMonth - 1
  while (year < lastYear || (year === lastYear && monthIndex <= lastMonth - 1)) {
    const key = `${year}-${String(monthIndex + 1).padStart(2, "0")}`
    trend.push({
      month: key,
      label: `${trendMonthNames[monthIndex]} ${year}`,
      amountCollected: collectedByMonth.get(key) ?? 0,
    })
    monthIndex += 1
    if (monthIndex > 11) {
      monthIndex = 0
      year += 1
    }
  }

  return trend
}

export const branchSummary = {
  totalBranches: branches.length,
  activeBranches: branches.filter((branch) => branch.status === "active").length,
  maintenanceBranches: branches.filter(
    (branch) => branch.status === "maintenance"
  ).length,
  inactiveBranches: branches.filter(
    (branch) => branch.status === "inactive"
  ).length,
}

export const memberSummary = {
  totalMembers: members.length,
  activeMembers: members.filter(
    (member) => member.paymentStatus !== "expired"
  ).length,
  totalCollected: members.reduce((total, member) => total + member.paidAmount, 0),
  outstandingDue: members.reduce(
    (total, member) => total + getOutstandingDue(member),
    0
  ),
  membersWithDues: members.filter(
    (member) => member.planFee > member.paidAmount
  ).length,
}

export const employeeSummary = {
  totalEmployees: employees.length,
  activeEmployees: employees.filter((employee) => employee.status === "active")
    .length,
  inactiveEmployees: employees.filter(
    (employee) => employee.status === "inactive"
  ).length,
}

export const ownerSummary = {
  totalMembers: members.length,
  activeMembers: members.filter(
    (member) => member.paymentStatus !== "expired"
  ).length,
  activeStaff: employees.filter((employee) => employee.status === "active")
    .length,
  totalBranches: branches.length,
}
