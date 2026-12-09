"use client"

import { useState } from "react"
import type { FormEvent, ReactNode } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Branch, Employee } from "@/lib/mock-data"

interface AddEmployeeDialogProps {
  branches: Branch[]
  onAdd: (
    employee: Pick<
      Employee,
      "name" | "email" | "branchId" | "phone" | "designation"
    >
  ) => void
  children: ReactNode
  triggerClassName?: string
}

export function AddEmployeeDialog({
  branches,
  onAdd,
  children,
  triggerClassName,
}: AddEmployeeDialogProps) {
  const [open, setOpen] = useState(false)
  const [branchId, setBranchId] = useState("")
  const [branchError, setBranchError] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!branchId) {
      setBranchError(true)
      return
    }

    const formData = new FormData(event.currentTarget)
    const value = (name: string) => String(formData.get(name) ?? "").trim()

    onAdd({
      name: value("name"),
      email: value("email"),
      phone: value("phone"),
      designation: value("designation"),
      branchId,
    })
    event.currentTarget.reset()
    setBranchId("")
    setBranchError(false)
    setOpen(false)
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) {
      setBranchError(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="brand"
          className={triggerClassName}
        >
          {children}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add employee</DialogTitle>
          <DialogDescription>
            Add employee contact details and assign them to one branch.
          </DialogDescription>
        </DialogHeader>
        {branches.length === 0 ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground" role="status">
              Create a gym branch before adding an employee.
            </p>
            <Button asChild variant="outline">
              <Link href="/owner/gyms">Go to My Gyms</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="employee-name">Full name</Label>
                <Input
                  id="employee-name"
                  name="name"
                  autoComplete="name"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="employee-designation">Designation</Label>
                <Input
                  id="employee-designation"
                  name="designation"
                  placeholder="e.g. Personal Trainer"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="employee-email">Email</Label>
                <Input
                  id="employee-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="employee-phone">Phone</Label>
                <Input
                  id="employee-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="employee-branch">Assigned branch</Label>
                <Select
                  value={branchId}
                  onValueChange={(value) => {
                    setBranchId(value)
                    setBranchError(false)
                  }}
                >
                  <SelectTrigger
                    id="employee-branch"
                    aria-label="Assigned branch"
                    aria-required="true"
                    aria-invalid={branchError}
                    aria-describedby={
                      branchError ? "employee-branch-error" : undefined
                    }
                    className="w-full bg-background"
                  >
                    <SelectValue placeholder="Select one branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {branchError && (
                  <p
                    id="employee-branch-error"
                    className="text-xs text-destructive"
                    role="alert"
                  >
                    Choose a branch before adding this employee.
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="brand">
                Add employee
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
