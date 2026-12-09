"use client"

import { Plus } from "lucide-react"

import { AddEmployeeDialog } from "@/components/owner/employees/add-employee-dialog"
import { EmptyEmployees } from "@/components/owner/employees/empty-employees"
import { EmployeeSummaryCards } from "@/components/owner/employees/employee-summary-cards"
import { EmployeeTable } from "@/components/owner/employees/employee-table"
import { useOwnerData } from "@/components/owner/owner-data-provider"

export default function OwnerEmployeesPage() {
  const { branches, employees, addEmployee } = useOwnerData()

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Employee Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your gym staff and branch assignments.
          </p>
        </div>
        <AddEmployeeDialog
          branches={branches}
          onAdd={addEmployee}
          triggerClassName="w-full sm:w-auto"
        >
          <Plus className="size-4" />
          Add Employee
        </AddEmployeeDialog>
      </div>

      <EmployeeSummaryCards employees={employees} />

      {employees.length > 0 ? (
        <EmployeeTable employees={employees} branches={branches} />
      ) : (
        <EmptyEmployees
          action={
            <AddEmployeeDialog
              branches={branches}
              onAdd={addEmployee}
              triggerClassName="mt-1"
            >
              <Plus className="size-4" />
              Add Employee
            </AddEmployeeDialog>
          }
        />
      )}
    </div>
  )
}
