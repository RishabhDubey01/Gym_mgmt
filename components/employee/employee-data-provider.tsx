"use client"

import { createContext, useContext, useState, useSyncExternalStore } from "react"
import type { ReactNode } from "react"

import {
  getFinancialKPIs,
  getMembersByBranch,
  getPaymentsByBranch,
  resolveCurrentEmployeeIdentity,
  members as mockMembers,
  type Branch,
  type Employee,
  type Member,
  type Payment,
  type FinancialKPIs,
} from "@/lib/mock-data"

interface EmployeeDataValue {
  employee: Employee | null
  assignedBranch: Branch | null
  assignedBranchId: string | null
  identityError: string | null
  members: Member[]
  payments: Payment[]
  financialSummary: FinancialKPIs | null
  referenceDate: string
  renewMember: (renewal: RenewalRecord) => void
  renewalHistory: RenewalRecord[]
  addMember: (
    member: Omit<Member, "id" | "branchId" | "paidAmount" | "paymentStatus">
  ) => Member
}

export interface RenewalRecord {
  memberId: string
  memberName: string
  branchId: string
  previousExpiryDate: string
  newExpiryDate: string
  renewalDate: string
  renewalAmount: number
  paymentMethod: "online" | "offline"
}

const EmployeeDataContext = createContext<EmployeeDataValue | null>(null)
const subscribeToReferenceDate = () => () => {}

export function EmployeeDataProvider({ children }: { children: ReactNode }) {
  const identity = resolveCurrentEmployeeIdentity()
  const referenceDate = useSyncExternalStore(
    subscribeToReferenceDate,
    () => new Date().toISOString().slice(0, 10),
    () => "2026-12-10"
  )
  const assignedBranchId = identity.assignedBranchId
  const [members, setMembers] = useState<Member[]>(() =>
    assignedBranchId ? getMembersByBranch(assignedBranchId) : []
  )
  const [renewalHistory, setRenewalHistory] = useState<RenewalRecord[]>([])
  const payments = assignedBranchId
    ? getPaymentsByBranch(assignedBranchId)
    : []
  const financialSummary = assignedBranchId
    ? (() => {
        const baseSummary = getFinancialKPIs(assignedBranchId)
        const totalBilled = members.reduce(
          (total, member) => total + member.planFee,
          0
        )
        return {
          ...baseSummary,
          totalBilled,
          outstandingDues: totalBilled - baseSummary.amountCollected,
          membersWithDues: members.filter(
            (member) => member.planFee - member.paidAmount > 0
          ).length,
        }
      })()
    : null

  const renewMember = (renewal: RenewalRecord) => {
    setMembers((currentMembers) =>
      currentMembers.map((member) =>
        member.id === renewal.memberId &&
        member.branchId === renewal.branchId
          ? { ...member, expiryDate: renewal.newExpiryDate }
          : member
      )
    )
    setRenewalHistory((currentHistory) => [renewal, ...currentHistory])
  }

  const addMember = (
    member: Omit<Member, "id" | "branchId" | "paidAmount" | "paymentStatus">
  ) => {
    if (!assignedBranchId) {
      throw new Error("Cannot add a member without an assigned branch.")
    }

    const highestId = [...mockMembers, ...members].reduce(
      (highest, currentMember) => {
        const match = currentMember.id.match(/^MBR-(\d+)$/)
        return Math.max(highest, match ? Number(match[1]) : 0)
      },
      0
    )
    const createdMember: Member = {
      ...member,
      id: `MBR-${String(highestId + 1).padStart(4, "0")}`,
      branchId: assignedBranchId,
      paidAmount: 0,
      paymentStatus: "partial",
    }

    setMembers((currentMembers) => [...currentMembers, createdMember])
    return createdMember
  }

  return (
    <EmployeeDataContext.Provider
      value={{
        employee: identity.employee,
        assignedBranch: identity.assignedBranch,
        assignedBranchId,
        identityError: identity.error,
        members,
        payments,
        financialSummary,
        referenceDate,
        renewMember,
        renewalHistory,
        addMember,
      }}
    >
      {children}
    </EmployeeDataContext.Provider>
  )
}

export function useEmployeeData() {
  const employeeData = useContext(EmployeeDataContext)

  if (!employeeData) {
    throw new Error(
      "useEmployeeData must be used within EmployeeDataProvider."
    )
  }

  return employeeData
}
