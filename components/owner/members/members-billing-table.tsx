"use client"

import { useMemo, useState } from "react"
import {
  Download,
  HandCoins,
  Pencil,
  ReceiptText,
} from "lucide-react"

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
import { MemberFilters } from "@/components/owner/members/member-filters"
import {
  formatDate,
  formatINR,
  getBranchLocation,
  getBranchOptions,
  getOutstandingDue,
  memberPaymentStatusLabels,
  paymentMethodLabels,
  type Member,
  type MemberPaymentStatus,
} from "@/lib/mock-data"
import {
  StatusBadge,
  type StatusTone,
} from "@/components/owner/status-badge"

const statusTones: Record<MemberPaymentStatus, StatusTone> = {
  paid: "success",
  partial: "warning",
  expired: "danger",
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

interface MembersBillingTableProps {
  members: Member[]
}

export function MembersBillingTable({ members }: MembersBillingTableProps) {
  const [query, setQuery] = useState("")
  const [branch, setBranch] = useState("all")
  const [status, setStatus] = useState<MemberPaymentStatus | "all">("all")

  const branches = useMemo(
    () => getBranchOptions(members.map((member) => member.branchId)),
    [members]
  )

  const hasFilters =
    query.trim().length > 0 || branch !== "all" || status !== "all"

  const filteredMembers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return members.filter((member) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        member.name.toLowerCase().includes(normalizedQuery) ||
        member.id.toLowerCase().includes(normalizedQuery)
      const matchesBranch = branch === "all" || member.branchId === branch
      const matchesStatus =
        status === "all" || member.paymentStatus === status

      return matchesQuery && matchesBranch && matchesStatus
    })
  }, [members, query, branch, status])

  const duesCount = filteredMembers.filter(
    (member) => getOutstandingDue(member) > 0
  ).length

  const clearFilters = () => {
    setQuery("")
    setBranch("all")
    setStatus("all")
  }

  const countLabel = hasFilters
    ? `${filteredMembers.length} of ${members.length} members`
    : `${members.length} members`

  return (
    <Card size="sm" className="gap-0 overflow-hidden py-0">
      <CardHeader className="border-b px-4 py-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-sm font-semibold text-foreground">
                All Members
              </CardTitle>
              <CardDescription className="text-xs">
                {countLabel} · {duesCount} with dues
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5"
            >
              <Download className="size-3.5" />
              Export CSV
            </Button>
          </div>
          <MemberFilters
            query={query}
            branch={branch}
            status={status}
            branches={branches}
            hasFilters={hasFilters}
            onQueryChange={setQuery}
            onBranchChange={setBranch}
            onStatusChange={setStatus}
            onClear={clearFilters}
          />
        </div>
      </CardHeader>

      {filteredMembers.length > 0 ? (
        <Table className="min-w-[1040px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                Member
              </TableHead>
              <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                Gym Branch
              </TableHead>
              <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                Membership Plan
              </TableHead>
              <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                Start Date
              </TableHead>
              <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                Expiry Date
              </TableHead>
              <TableHead className="h-9 px-3 text-right text-xs font-medium text-muted-foreground">
                Plan Fee
              </TableHead>
              <TableHead className="h-9 px-3 text-right text-xs font-medium text-muted-foreground">
                Paid Amount
              </TableHead>
              <TableHead className="h-9 px-3 text-xs font-medium text-muted-foreground">
                Payment Status
              </TableHead>
              <TableHead className="h-9 px-3 text-right text-xs font-medium text-muted-foreground">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredMembers.map((member) => {
              const due = getOutstandingDue(member)

              return (
                <TableRow key={member.id}>
                  <TableCell className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="shrink-0">
                        <AvatarFallback className="bg-brand-muted font-semibold text-brand">
                          {getInitials(member.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-foreground">
                          {member.name}
                        </span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {member.id}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-3 py-3 text-sm whitespace-nowrap text-muted-foreground">
                    {getBranchLocation(member.branchId)}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-sm whitespace-nowrap text-foreground">
                    {member.plan}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                    {formatDate(member.startDate)}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                    {formatDate(member.expiryDate)}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-right text-sm text-muted-foreground tabular-nums">
                    {formatINR(member.planFee)}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-right">
                    <div className="flex flex-col items-end gap-0.5">
                      <span className="text-sm font-medium text-foreground tabular-nums">
                        {formatINR(member.paidAmount)}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {paymentMethodLabels[member.paymentMethod]}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <StatusBadge tone={statusTones[member.paymentStatus]}>
                      {memberPaymentStatusLabels[member.paymentStatus]}
                    </StatusBadge>
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <div className="flex items-center justify-end gap-0.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`View receipt for ${member.name}`}
                        title="View receipt"
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <ReceiptText className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={due <= 0}
                        aria-label={
                          due > 0
                            ? `Settle due for ${member.name}`
                            : `No outstanding due for ${member.name}`
                        }
                        title={due > 0 ? "Settle due" : "No outstanding due"}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <HandCoins className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${member.name}`}
                        title="Edit member"
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      ) : (
        <CardContent className="flex flex-col items-center gap-1 px-4 py-12 text-center">
          <CardTitle>No members match your filters</CardTitle>
          <CardDescription>
            Try a different search term, branch, or payment status.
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
