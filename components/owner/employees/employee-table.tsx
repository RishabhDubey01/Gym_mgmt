"use client"

import { useMemo, useState } from "react"
import { Eye, Pencil } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EmployeeFilters } from "@/components/owner/employees/employee-filters"
import {
  employeeStatusLabels,
  formatDate,
  type Branch,
  type BranchOption,
  type Employee,
  type EmployeeStatus,
} from "@/lib/mock-data"
import {
  StatusBadge,
  type StatusTone,
} from "@/components/owner/status-badge"

const statusTones: Record<EmployeeStatus, StatusTone> = {
  active: "success",
  inactive: "neutral",
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

interface EmployeeTableProps {
  employees: Employee[]
  branches: Branch[]
}

export function EmployeeTable({
  employees,
  branches,
}: EmployeeTableProps) {
  const [query, setQuery] = useState("")
  const [branch, setBranch] = useState("all")
  const [status, setStatus] = useState<EmployeeStatus | "all">("all")

  const branchOptions = useMemo<BranchOption[]>(
    () =>
      branches.map((branch) => ({
        id: branch.id,
        label: branch.location,
      })),
    [branches]
  )
  const branchLocationById = useMemo(
    () => new Map(branches.map((branch) => [branch.id, branch.location])),
    [branches]
  )

  const hasFilters =
    query.trim().length > 0 || branch !== "all" || status !== "all"

  const filteredEmployees = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return employees.filter((employee) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        employee.name.toLowerCase().includes(normalizedQuery) ||
        employee.id.toLowerCase().includes(normalizedQuery) ||
        employee.email.toLowerCase().includes(normalizedQuery) ||
        employee.designation.toLowerCase().includes(normalizedQuery)
      const matchesBranch = branch === "all" || employee.branchId === branch
      const matchesStatus = status === "all" || employee.status === status

      return matchesQuery && matchesBranch && matchesStatus
    })
  }, [employees, query, branch, status])

  const activeCount = filteredEmployees.filter(
    (employee) => employee.status === "active"
  ).length

  const clearFilters = () => {
    setQuery("")
    setBranch("all")
    setStatus("all")
  }

  const countLabel = hasFilters
    ? `${filteredEmployees.length} of ${employees.length} employees`
    : `${employees.length} employees`

  return (
    <Card size="sm" className="gap-0 overflow-hidden py-0">
      <CardHeader className="border-b px-4 py-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="text-sm font-semibold text-foreground">
              Employee Directory
            </CardTitle>
            <CardDescription className="text-xs">
              {countLabel} · {activeCount} active
            </CardDescription>
          </div>
          <EmployeeFilters
            query={query}
            branch={branch}
            status={status}
            branches={branchOptions}
            hasFilters={hasFilters}
            onQueryChange={setQuery}
            onBranchChange={setBranch}
            onStatusChange={setStatus}
            onClear={clearFilters}
          />
        </div>
      </CardHeader>

      {filteredEmployees.length > 0 ? (
        <Table className="min-w-[1080px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                Employee
              </TableHead>
              <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                Email
              </TableHead>
              <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                Assigned Gym
              </TableHead>
              <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                Phone
              </TableHead>
              <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                Joining Date
              </TableHead>
              <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                Status
              </TableHead>
              <TableHead className="h-9 px-3 text-right text-xs font-medium text-muted-foreground">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.map((employee) => (
              <TableRow key={employee.id}>
                <TableCell className="px-3 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="shrink-0">
                      <AvatarFallback className="bg-brand-muted font-semibold text-brand">
                        {getInitials(employee.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-foreground">
                        {employee.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {employee.designation}
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {employee.id}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-3 py-3 text-sm whitespace-nowrap text-muted-foreground">
                  <span title={employee.email}>{employee.email}</span>
                </TableCell>
                <TableCell className="px-3 py-3 text-sm whitespace-nowrap text-muted-foreground">
                  {branchLocationById.get(employee.branchId) ??
                    "Unknown branch"}
                </TableCell>
                <TableCell className="px-3 py-3 text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                  {employee.phone}
                </TableCell>
                <TableCell className="px-3 py-3 text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                  {formatDate(employee.joiningDate)}
                </TableCell>
                <TableCell className="px-3 py-3">
                  <StatusBadge tone={statusTones[employee.status]}>
                    {employeeStatusLabels[employee.status]}
                  </StatusBadge>
                </TableCell>
                <TableCell className="px-3 py-3">
                  <div className="flex items-center justify-end gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`View ${employee.name}`}
                      className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <Eye className="size-3.5" />
                      View
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Edit ${employee.name}`}
                      className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <CardContent className="flex flex-col items-center gap-1 px-4 py-12 text-center">
          <CardTitle>No employees match your filters</CardTitle>
          <CardDescription>
            Try a different search term, branch, or employee status.
          </CardDescription>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2 h-7"
            onClick={clearFilters}
          >
            Clear filters
          </Button>
        </CardContent>
      )}
    </Card>
  )
}
