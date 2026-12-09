"use client"

import { useState } from "react"
import { Plus } from "lucide-react"

import { AddGymDialog } from "@/components/owner/gyms/add-gym-dialog"
import { BranchSelector } from "@/components/owner/dashboard/branch-selector"
import { EmptyGyms } from "@/components/owner/dashboard/empty-gyms"
import { FinancialCharts } from "@/components/owner/dashboard/financial-charts"
import { FinancialSummaryCards } from "@/components/owner/dashboard/financial-summary-cards"
import { GymBranchesTable } from "@/components/owner/dashboard/gym-branches-table"
import { SummaryCards } from "@/components/owner/dashboard/summary-cards"
import { useOwnerData } from "@/components/owner/owner-data-provider"

export default function OwnerDashboardPage() {
  const { branches, employees, members, addBranch } = useOwnerData()
  const [selectedBranchId, setSelectedBranchId] = useState("all")
  const visibleBranches =
    selectedBranchId === "all"
      ? branches
      : branches.filter((branch) => branch.id === selectedBranchId)

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitor your gym business.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <BranchSelector
            branches={branches}
            value={selectedBranchId}
            onValueChange={setSelectedBranchId}
          />
          <AddGymDialog
            onAdd={addBranch}
            triggerClassName="w-full sm:w-auto"
          >
            <Plus className="size-4" />
            Add Gym
          </AddGymDialog>
        </div>
      </div>

      <SummaryCards
        branches={branches}
        employees={employees}
        members={members}
        selectedBranchId={selectedBranchId}
      />

      <FinancialSummaryCards
        branches={branches}
        selectedBranchId={selectedBranchId}
      />

      {branches.length > 0 ? (
        <>
          <FinancialCharts
            branches={visibleBranches}
            selectedBranchId={selectedBranchId}
          />
          <GymBranchesTable branches={visibleBranches} />
        </>
      ) : (
        <EmptyGyms
          action={
            <AddGymDialog onAdd={addBranch} triggerClassName="mt-1">
              <Plus className="size-4" />
              Add Your First Gym
            </AddGymDialog>
          }
        />
      )}
    </div>
  )
}
