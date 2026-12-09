"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type { ReactNode } from "react"

import {
  branches as initialBranches,
  employees as initialEmployees,
  members,
  type Branch,
  type Employee,
} from "@/lib/mock-data"

interface OwnerDataValue {
  branches: Branch[]
  employees: Employee[]
  members: typeof members
  addBranch: (
    branch: Pick<Branch, "name" | "location" | "address" | "contact" | "email">
  ) => void
  addEmployee: (
    employee: Pick<
      Employee,
      "name" | "email" | "branchId" | "phone" | "designation"
    >
  ) => void
}

const OwnerDataContext = createContext<OwnerDataValue | null>(null)

export function OwnerDataProvider({ children }: { children: ReactNode }) {
  const [branches, setBranches] = useState(initialBranches)
  const [employees, setEmployees] = useState(initialEmployees)

  const addBranch = useCallback(
    (
      branch: Pick<
        Branch,
        "name" | "location" | "address" | "contact" | "email"
      >
    ) => {
      setBranches((currentBranches) => [
        ...currentBranches,
        {
          ...branch,
          id: `branch-${crypto.randomUUID()}`,
          managerId: "",
          monthlyRevenue: 0,
          status: "active",
        },
      ])
    },
    []
  )

  const addEmployee = useCallback(
    (
      employee: Pick<
        Employee,
        "name" | "email" | "branchId" | "phone" | "designation"
      >
    ) => {
      setEmployees((currentEmployees) => {
        const nextId =
          currentEmployees.reduce((highestId, currentEmployee) => {
            const match = currentEmployee.id.match(/^EMP-(\d+)$/)
            return Math.max(highestId, match ? Number(match[1]) : 0)
          }, 0) + 1

        return [
          ...currentEmployees,
          {
            ...employee,
            id: `EMP-${String(nextId).padStart(4, "0")}`,
            joiningDate: new Date().toISOString().slice(0, 10),
            status: "active",
          },
        ]
      })
    },
    []
  )

  return (
    <OwnerDataContext.Provider
      value={{ branches, employees, members, addBranch, addEmployee }}
    >
      {children}
    </OwnerDataContext.Provider>
  )
}

export function useOwnerData() {
  const ownerData = useContext(OwnerDataContext)

  if (!ownerData) {
    throw new Error("useOwnerData must be used within OwnerDataProvider.")
  }

  return ownerData
}
