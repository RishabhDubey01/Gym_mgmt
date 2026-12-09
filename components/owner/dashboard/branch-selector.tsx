"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Branch } from "@/lib/mock-data"

interface BranchSelectorProps {
  branches: Branch[]
  value: string
  onValueChange: (value: string) => void
}

export function BranchSelector({
  branches,
  value,
  onValueChange,
}: BranchSelectorProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger
        size="sm"
        aria-label="Select gym branch"
        className="h-8 w-full bg-background sm:w-52"
      >
        <SelectValue placeholder="All branches" />
      </SelectTrigger>
      <SelectContent align="end">
        <SelectItem value="all">All branches</SelectItem>
        {branches.map((branch) => (
          <SelectItem key={branch.id} value={branch.id}>
            {branch.location}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
