"use client"

import { Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  memberPaymentStatusLabels,
  memberPaymentStatuses,
  type BranchOption,
  type MemberPaymentStatus,
} from "@/lib/mock-data"

interface MemberFiltersProps {
  query: string
  branch: string
  status: MemberPaymentStatus | "all"
  branches: BranchOption[]
  hasFilters: boolean
  onQueryChange: (value: string) => void
  onBranchChange: (value: string) => void
  onStatusChange: (value: MemberPaymentStatus | "all") => void
  onClear: () => void
}

export function MemberFilters({
  query,
  branch,
  status,
  branches,
  hasFilters,
  onQueryChange,
  onBranchChange,
  onStatusChange,
  onClear,
}: MemberFiltersProps) {
  const selectedBranchLabel =
    branches.find((branchOption) => branchOption.id === branch)?.label ??
    "All branches"

  return (
    <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
      <div className="relative lg:w-56">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search member or ID..."
          aria-label="Search members by name or ID"
          className="h-8 w-full pl-8"
        />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:items-center">
        <Select value={branch} onValueChange={onBranchChange}>
          <SelectTrigger
            size="sm"
            aria-label="Filter members by branch"
            className="h-8 w-full bg-background lg:w-44"
          >
            <SelectValue placeholder="All branches">
              {branch === "all" ? "All branches" : selectedBranchLabel}
            </SelectValue>
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="all">All branches</SelectItem>
            {branches.map((branchOption) => (
              <SelectItem key={branchOption.id} value={branchOption.id}>
                {branchOption.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={status}
          onValueChange={(value) =>
            onStatusChange(value as MemberPaymentStatus | "all")
          }
        >
          <SelectTrigger
            size="sm"
            aria-label="Filter members by payment status"
            className="h-8 w-full bg-background lg:w-36"
          >
            <SelectValue placeholder="All status">
              {status === "all"
                ? "All status"
                : memberPaymentStatusLabels[status]}
            </SelectValue>
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="all">All status</SelectItem>
            {memberPaymentStatuses.map((paymentStatus) => (
              <SelectItem key={paymentStatus} value={paymentStatus}>
                {memberPaymentStatusLabels[paymentStatus]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClear}
          disabled={!hasFilters}
          className="h-8 justify-center gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground sm:col-span-2 lg:col-span-1 lg:justify-start"
        >
          <X className="size-3.5" />
          Clear filters
        </Button>
      </div>
    </div>
  )
}
