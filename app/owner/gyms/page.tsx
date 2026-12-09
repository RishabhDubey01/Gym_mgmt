"use client"

import { Plus } from "lucide-react"

import { AddGymDialog } from "@/components/owner/gyms/add-gym-dialog"
import { EmptyGyms } from "@/components/owner/gyms/empty-gyms"
import { GymBranchesTable } from "@/components/owner/gyms/gym-branches-table"
import { GymSummaryCards } from "@/components/owner/gyms/gym-summary-cards"
import { useOwnerData } from "@/components/owner/owner-data-provider"

export default function OwnerGymsPage() {
  const { branches, addBranch } = useOwnerData()

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            My Gyms
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your gym branches and their information.
          </p>
        </div>
        <AddGymDialog
          onAdd={addBranch}
          triggerClassName="w-full sm:w-auto"
        >
          <Plus className="size-4" />
          Add Gym
        </AddGymDialog>
      </div>

      <GymSummaryCards branches={branches} />

      {branches.length > 0 ? (
        <GymBranchesTable branches={branches} />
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
