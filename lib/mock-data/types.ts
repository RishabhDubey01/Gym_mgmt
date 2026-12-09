export type BranchStatus = "active" | "maintenance" | "inactive"
export type MemberPaymentStatus = "paid" | "partial" | "expired"
export type PaymentMethod = "online" | "offline"
export type PaymentTransactionStatus = "succeeded" | "pending" | "failed"
export type EmployeeStatus = "active" | "inactive"

export interface Branch {
  id: string
  name: string
  location: string
  address: string
  contact: string
  email: string
  managerId: string
  monthlyRevenue: number
  status: BranchStatus
}

export interface Member {
  id: string
  name: string
  contact?: string
  email?: string
  branchId: string
  plan: string
  startDate: string
  expiryDate: string
  planFee: number
  paidAmount: number
  paymentStatus: MemberPaymentStatus
  paymentMethod: PaymentMethod
}

export interface Payment {
  id: string
  branchId: string
  memberId: string
  amount: number
  paidAt: string
  method: PaymentMethod
  status: PaymentTransactionStatus
}

export interface Employee {
  id: string
  name: string
  email: string
  branchId: string
  phone: string
  designation: string
  joiningDate: string
  status: EmployeeStatus
}

export interface BranchOption {
  id: string
  label: string
}

export interface BranchDataset {
  branch: Branch
  employees: Employee[]
  members: Member[]
  payments: Payment[]
}

export const branchStatusLabels: Record<BranchStatus, string> = {
  active: "Active",
  maintenance: "Maintenance",
  inactive: "Inactive",
}

export const branchStatuses: BranchStatus[] = [
  "active",
  "maintenance",
  "inactive",
]

export const memberPaymentStatusLabels: Record<MemberPaymentStatus, string> = {
  paid: "Paid",
  partial: "Partial",
  expired: "Expired",
}

export const memberPaymentStatuses: MemberPaymentStatus[] = [
  "paid",
  "partial",
  "expired",
]

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  online: "Online",
  offline: "Offline",
}

export const employeeStatusLabels: Record<EmployeeStatus, string> = {
  active: "Active",
  inactive: "Inactive",
}

export const employeeStatuses: EmployeeStatus[] = ["active", "inactive"]
