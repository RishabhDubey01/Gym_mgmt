"use client"

import { useMemo, useState } from "react"
import { Eye, Pencil, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  branchStatusLabels,
  branchStatuses,
  getBranchManagerName,
  type Branch,
  type BranchStatus,
} from "@/lib/mock-data"
import {
  StatusBadge,
  type StatusTone,
} from "@/components/owner/status-badge"

const statusTones: Record<BranchStatus, StatusTone> = {
  active: "success",
  maintenance: "warning",
  inactive: "neutral",
}

interface GymBranchesTableProps {
  branches: Branch[]
}

export function GymBranchesTable({ branches }: GymBranchesTableProps) {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<BranchStatus | "all">("all")

  const activeCount = branches.filter(
    (branch) => branch.status === "active"
  ).length

  const filteredBranches = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return branches.filter((branch) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [branch.name, branch.location, branch.address].some((value) =>
          value.toLowerCase().includes(normalizedQuery)
        )
      const matchesStatus = status === "all" || branch.status === status

      return matchesQuery && matchesStatus
    })
  }, [branches, query, status])

  const clearFilters = () => {
    setQuery("")
    setStatus("all")
  }

  return (
    <Card size="sm" className="gap-0 overflow-hidden py-0">
      <CardHeader className="border-b px-4 py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="text-sm font-semibold text-foreground">
              Gym Branches
            </CardTitle>
            <CardDescription className="text-xs">
              {branches.length} {branches.length === 1 ? "branch" : "branches"}{" "}
              · {activeCount} active
            </CardDescription>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name or location..."
                aria-label="Search gym branches by name or location"
                className="h-8 w-full pl-8 sm:w-56"
              />
            </div>
            <Select
              value={status}
              onValueChange={(value) => setStatus(value as BranchStatus | "all")}
            >
              <SelectTrigger
                size="sm"
                aria-label="Filter branches by status"
                className="h-8 w-full bg-background sm:w-36"
              >
                <SelectValue placeholder="All status">
                  {status === "all" ? "All status" : branchStatusLabels[status]}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="all">All status</SelectItem>
                {branchStatuses.map((branchStatus) => (
                  <SelectItem key={branchStatus} value={branchStatus}>
                    {branchStatusLabels[branchStatus]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>

      {filteredBranches.length > 0 ? (
        <Table className="min-w-[980px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">
                Gym Name
              </TableHead>
              <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">
                Location
              </TableHead>
              <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">
                Contact
              </TableHead>
              <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">
                Email
              </TableHead>
              <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">
                Manager
              </TableHead>
              <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">
                Status
              </TableHead>
              <TableHead className="h-9 px-4 text-right text-xs font-medium text-muted-foreground">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBranches.map((branch) => (
              <TableRow key={branch.id}>
                <TableCell className="px-4 py-3 text-sm font-medium text-foreground">
                  {branch.name}
                </TableCell>
                <TableCell className="max-w-[240px] px-4 py-3 whitespace-normal">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm text-foreground">
                      {branch.location}
                    </span>
                    <span className="text-xs leading-snug text-muted-foreground">
                      {branch.address}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="px-4 py-3 text-sm text-muted-foreground tabular-nums">
                  {branch.contact}
                </TableCell>
                <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                  {branch.email}
                </TableCell>
                <TableCell className="px-4 py-3 text-sm text-foreground">
                  {getBranchManagerName(branch.id)}
                </TableCell>
                <TableCell className="px-4 py-3">
                  <StatusBadge tone={statusTones[branch.status]}>
                    {branchStatusLabels[branch.status]}
                  </StatusBadge>
                </TableCell>
                <TableCell className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`View ${branch.name} in ${branch.location}`}
                      className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <Eye className="size-3.5" />
                      View
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Edit ${branch.name} in ${branch.location}`}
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
          <CardTitle>No branches match your filters</CardTitle>
          <CardDescription>Try a different search term or status.</CardDescription>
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
