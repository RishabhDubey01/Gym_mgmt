"use client"

import { useMemo, useState } from "react"
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Mail,
  Phone,
  Search,
  UserCheck,
  Users,
  X,
} from "lucide-react"

import { useEmployeeData } from "@/components/employee/employee-data-provider"
import { AddEmployeeMemberDialog } from "@/components/employee/add-employee-member-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { StatusBadge } from "@/components/owner/status-badge"
import {
  formatDate,
  formatINR,
  getMembershipDaysRemaining,
  getOutstandingDue,
  isMembershipActive,
  paymentMethodLabels,
  type Member,
  type Payment,
} from "@/lib/mock-data"

type MemberFilter = "all" | "active" | "expired" | "outstanding"

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

function IdentityFallback({ message }: { message: string }) {
  return (
    <Card size="sm" className="gap-0 py-0">
      <CardContent className="p-6">
        <CardTitle>Employee identity unavailable</CardTitle>
        <CardDescription className="mt-1">{message}</CardDescription>
      </CardContent>
    </Card>
  )
}

export function EmployeeMembersDirectory() {
  const {
    employee,
    assignedBranch,
    identityError,
    members,
    payments,
    referenceDate,
  } = useEmployeeData()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<MemberFilter>("all")
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [successMessage, setSuccessMessage] = useState("")
  const activeCount = members.filter((member) =>
    isMembershipActive(member.expiryDate, referenceDate)
  ).length
  const expiredCount = members.length - activeCount
  const membersWithDues = members.filter(
    (member) => getOutstandingDue(member) > 0
  ).length

  const normalizedQuery = query.trim().toLowerCase()
  const filteredMembers = useMemo(() => {
    return [...members]
      .filter((member) => {
        const matchesQuery =
          normalizedQuery.length === 0 ||
          member.name.toLowerCase().includes(normalizedQuery) ||
          member.id.toLowerCase().includes(normalizedQuery) ||
          (member.contact?.toLowerCase().includes(normalizedQuery) ?? false)

        const active = isMembershipActive(member.expiryDate, referenceDate)
        const matchesFilter =
          filter === "all" ||
          (filter === "active" && active) ||
          (filter === "expired" && !active) ||
          (filter === "outstanding" && getOutstandingDue(member) > 0)

        return matchesQuery && matchesFilter
      })
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
  }, [filter, members, normalizedQuery, referenceDate])

  if (!employee || !assignedBranch || identityError) {
    return (
      <IdentityFallback
        message={
          identityError ??
          "The current employee or assigned branch could not be resolved."
        }
      />
    )
  }

  const clearFilters = () => {
    setQuery("")
    setFilter("all")
  }

  const hasFilters = normalizedQuery.length > 0 || filter !== "all"

  const stats = [
    {
      label: "Total Members",
      value: members.length,
      helper: assignedBranch.location,
      icon: Users,
    },
    {
      label: "Active Memberships",
      value: activeCount,
      helper: "Based on expiry date",
      icon: UserCheck,
    },
    {
      label: "Expired Memberships",
      value: expiredCount,
      helper: "Expiry date passed",
      icon: CalendarDays,
    },
    {
      label: "Members With Dues",
      value: membersWithDues,
      helper: "Outstanding balance",
      icon: AlertCircle,
    },
  ]

  const selectedPayments: Payment[] = selectedMember
    ? payments
        .filter(
          (payment) =>
            payment.memberId === selectedMember.id &&
            payment.branchId === assignedBranch.id
        )
        .sort(
          (a, b) =>
            b.paidAt.localeCompare(a.paidAt) || b.id.localeCompare(a.id)
        )
    : []

  return (
    <div className="flex min-w-0 flex-col gap-5 md:gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Members
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage and view members assigned to your branch.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="px-3 py-1.5">
            {assignedBranch.location}
          </Badge>
          <Badge variant="secondary" className="px-3 py-1.5 tabular-nums">
            {members.length} {members.length === 1 ? "member" : "members"}
          </Badge>
          <AddEmployeeMemberDialog
            onAdded={(member) =>
              setSuccessMessage(
                `${member.name} (${member.id}) was added to ${assignedBranch.location}. No payment was recorded.`
              )
            }
          />
        </div>
      </div>

      {successMessage ? (
        <div className="flex items-start gap-2 rounded-lg border border-brand/20 bg-brand-muted px-3 py-2.5 text-sm text-brand">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span className="flex-1">{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss notification"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, helper, icon: Icon }) => (
          <Card key={label} size="sm" className="gap-0 py-0">
            <CardContent className="flex flex-col gap-4 p-4">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  {label}
                </CardTitle>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-muted text-brand">
                  <Icon className="size-3.5" />
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-2xl font-semibold tracking-tight tabular-nums">
                  {value}
                </span>
                <CardDescription className="text-xs">{helper}</CardDescription>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card size="sm" className="min-w-0 gap-0 overflow-hidden py-0">
        <CardHeader className="border-b px-4 py-4">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-col gap-0.5">
                <CardTitle className="text-sm font-semibold">Member Directory</CardTitle>
              </div>
              <CardDescription className="text-xs">
                {hasFilters
                  ? `${filteredMembers.length} of ${members.length} members`
                  : `${members.length} members`}
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name or member ID..."
                  aria-label="Search members by name or member ID"
                  className="h-8 w-full pl-8"
                />
              </div>
              <Select
                value={filter}
                onValueChange={(value) => setFilter(value as MemberFilter)}
              >
                <SelectTrigger
                  size="sm"
                  aria-label="Filter members"
                  className="h-8 w-full bg-background sm:w-44"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="start">
                  <SelectItem value="all">All Members</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="outstanding">With Outstanding Dues</SelectItem>
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                disabled={!hasFilters}
                className="h-8 justify-start gap-1.5 px-2 text-xs text-muted-foreground"
              >
                <X className="size-3.5" />
                Clear filters
              </Button>
            </div>
          </div>
        </CardHeader>

        {members.length === 0 ? (
          <CardContent className="flex min-h-48 flex-col items-center justify-center gap-1 text-center">
            <CardTitle>No members assigned</CardTitle>
            <CardDescription>
              This branch does not currently have any members.
            </CardDescription>
          </CardContent>
        ) : filteredMembers.length === 0 ? (
          <CardContent className="flex min-h-48 flex-col items-center justify-center gap-1 text-center">
            <CardTitle>No members match</CardTitle>
            <CardDescription>
              Try a different search term or reset the selected filter.
            </CardDescription>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearFilters}
              className="mt-3"
            >
              Clear filters
            </Button>
          </CardContent>
        ) : (
          <Table className="min-w-[940px]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-9 px-4 text-xs text-muted-foreground">Member</TableHead>
                <TableHead className="h-9 px-4 text-xs text-muted-foreground">Contact</TableHead>
                <TableHead className="h-9 px-4 text-xs text-muted-foreground">Membership</TableHead>
                <TableHead className="h-9 px-4 text-xs text-muted-foreground">Joined Date</TableHead>
                <TableHead className="h-9 px-4 text-xs text-muted-foreground">Expiry Date</TableHead>
                <TableHead className="h-9 px-4 text-xs text-muted-foreground">Status</TableHead>
                <TableHead className="h-9 px-4 text-right text-xs text-muted-foreground">Outstanding</TableHead>
                <TableHead className="h-9 px-4 text-right text-xs text-muted-foreground">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMembers.map((member) => {
                const active = isMembershipActive(
                  member.expiryDate,
                  referenceDate
                )
                const due = getOutstandingDue(member)
                return (
                  <TableRow key={member.id}>
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar className="size-8 shrink-0">
                          <AvatarFallback className="bg-brand-muted text-xs font-semibold text-brand">
                            {getInitials(member.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">{member.name}</span>
                          <span className="text-xs text-muted-foreground tabular-nums">{member.id}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground">
                      {member.contact ?? "Not available"}
                    </TableCell>
                    <TableCell className="px-4 py-3">{member.plan}</TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground tabular-nums">
                      {formatDate(member.startDate)}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground tabular-nums">
                      {formatDate(member.expiryDate)}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <StatusBadge tone={active ? "success" : "danger"}>
                        {active ? "Active" : "Expired"}
                      </StatusBadge>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right font-medium tabular-nums">
                      {due > 0 ? formatINR(due) : "₹0"}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedMember(member)}
                        className="h-7 px-2 text-xs"
                      >
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      <Dialog
        open={selectedMember !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedMember(null)
        }}
      >
        <DialogContent className="max-h-[calc(100vh-2rem)] max-w-[calc(100%-2rem)] overflow-y-auto sm:max-w-2xl">
          {selectedMember ? (
            <>
              <DialogHeader>
                <DialogTitle>Member Details</DialogTitle>
                <DialogDescription>
                  {selectedMember.id} · {assignedBranch.location}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 sm:grid-cols-2">
                <Card size="sm" className="gap-0 py-0">
                  <CardHeader className="border-b px-4 py-3">
                    <CardTitle className="text-sm">Personal Information</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-3 p-4 text-xs">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-9">
                        <AvatarFallback className="bg-brand-muted font-semibold text-brand">
                          {getInitials(selectedMember.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">{selectedMember.name}</p>
                        <p className="text-muted-foreground tabular-nums">{selectedMember.id}</p>
                      </div>
                    </div>
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="size-3.5" />
                      {selectedMember.contact ?? "Contact not available"}
                    </p>
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="size-3.5" />
                      {selectedMember.email ?? "Email not available"}
                    </p>
                    <p>
                      <span className="text-muted-foreground">Join date: </span>
                      <span>{formatDate(selectedMember.startDate)}</span>
                    </p>
                  </CardContent>
                </Card>

                <Card size="sm" className="gap-0 py-0">
                  <CardHeader className="border-b px-4 py-3">
                    <CardTitle className="text-sm">Membership</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-3 p-4 text-xs">
                    <p>
                      <span className="text-muted-foreground">Plan: </span>
                      <span className="font-medium">{selectedMember.plan}</span>
                    </p>
                    <p>
                      <span className="text-muted-foreground">Start date: </span>
                      {formatDate(selectedMember.startDate)}
                    </p>
                    <p>
                      <span className="text-muted-foreground">Expiry date: </span>
                      {formatDate(selectedMember.expiryDate)}
                    </p>
                    <div>
                      <StatusBadge
                        tone={
                          isMembershipActive(selectedMember.expiryDate, referenceDate)
                            ? "success"
                            : "danger"
                        }
                      >
                        {isMembershipActive(selectedMember.expiryDate, referenceDate)
                          ? "Active"
                          : "Expired"}
                      </StatusBadge>
                    </div>
                    {isMembershipActive(selectedMember.expiryDate, referenceDate) && (
                      <p className="text-muted-foreground">
                        {getMembershipDaysRemaining(
                          selectedMember.expiryDate,
                          referenceDate
                        )}{" "}
                        days remaining
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card size="sm" className="gap-0 py-0">
                <CardHeader className="border-b px-4 py-3">
                  <CardTitle className="text-sm">Payment Summary</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-3 p-4 text-xs sm:grid-cols-4">
                  <div>
                    <p className="text-muted-foreground">Total billed</p>
                    <p className="mt-1 font-semibold tabular-nums">
                      {formatINR(selectedMember.planFee)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Collected</p>
                    <p className="mt-1 font-semibold tabular-nums">
                      {formatINR(selectedMember.paidAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Outstanding</p>
                    <p className="mt-1 font-semibold tabular-nums">
                      {getOutstandingDue(selectedMember) > 0
                        ? formatINR(getOutstandingDue(selectedMember))
                        : "₹0"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Payment status</p>
                    <p className="mt-1 font-medium capitalize">
                      {selectedMember.paymentStatus}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card size="sm" className="min-w-0 gap-0 overflow-hidden py-0">
                <CardHeader className="border-b px-4 py-3">
                  <CardTitle className="text-sm">Recent Payment History</CardTitle>
                </CardHeader>
                {selectedPayments.length > 0 ? (
                  <Table className="min-w-[520px]">
                    <TableHeader>
                      <TableRow>
                        <TableHead className="px-4">Date</TableHead>
                        <TableHead className="px-4 text-right">Amount</TableHead>
                        <TableHead className="px-4">Method</TableHead>
                        <TableHead className="px-4 text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedPayments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell className="px-4 py-3 text-muted-foreground">
                            {formatDate(payment.paidAt)}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-right font-medium tabular-nums">
                            {formatINR(payment.amount)}
                          </TableCell>
                          <TableCell className="px-4 py-3">
                            {paymentMethodLabels[payment.method]}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-right">
                            <StatusBadge
                              tone={
                                payment.status === "succeeded"
                                  ? "success"
                                  : payment.status === "pending"
                                    ? "warning"
                                    : "danger"
                              }
                            >
                              {payment.status === "succeeded"
                                ? "Successful"
                                : payment.status === "pending"
                                  ? "Pending"
                                  : "Failed"}
                            </StatusBadge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <CardContent className="flex min-h-24 items-center justify-center text-sm text-muted-foreground">
                    No payment history available
                  </CardContent>
                )}
              </Card>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedMember(null)}
                >
                  Close
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
