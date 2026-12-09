"use client"

import { useMemo, useState } from "react"
import {
  CalendarClock,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react"

import { useEmployeeData, type RenewalRecord } from "@/components/employee/employee-data-provider"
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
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
  isMembershipActive,
  paymentMethodLabels,
  type Member,
  type PaymentMethod,
} from "@/lib/mock-data"

type MembershipTab = "active" | "expired" | "history"

function addPlanDuration(expiryDate: string, plan: string) {
  const date = new Date(`${expiryDate.slice(0, 10)}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime())) return ""
  const normalizedPlan = plan.toLowerCase()

  if (normalizedPlan.includes("annual")) date.setUTCFullYear(date.getUTCFullYear() + 1)
  else if (normalizedPlan.includes("half-year")) date.setUTCMonth(date.getUTCMonth() + 6)
  else if (normalizedPlan.includes("quarter")) date.setUTCMonth(date.getUTCMonth() + 3)
  else date.setUTCMonth(date.getUTCMonth() + 1)

  return date.toISOString().slice(0, 10)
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

export function EmployeeMemberships() {
  const {
    employee,
    assignedBranch,
    assignedBranchId,
    identityError,
    members,
    referenceDate,
    renewMember,
    renewalHistory,
  } = useEmployeeData()
  const [tab, setTab] = useState<MembershipTab>("active")
  const [query, setQuery] = useState("")
  const [planFilter, setPlanFilter] = useState("all")
  const [expiringSoonOnly, setExpiringSoonOnly] = useState(false)
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [newExpiryDate, setNewExpiryDate] = useState("")
  const [renewalAmount, setRenewalAmount] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("online")
  const [validationError, setValidationError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const activeCount = members.filter((member) =>
    isMembershipActive(member.expiryDate, referenceDate)
  ).length
  const expiredCount = members.length - activeCount
  const expiringSoonCount = members.filter((member) => {
    const days = getMembershipDaysRemaining(member.expiryDate, referenceDate)
    return days !== null && days >= 0 && days <= 30
  }).length

  const plans = useMemo(
    () => Array.from(new Set(members.map((member) => member.plan))).sort(),
    [members]
  )
  const normalizedQuery = query.trim().toLowerCase()

  const visibleMembers = useMemo(() => {
    return [...members]
      .filter((member) => {
        const active = isMembershipActive(member.expiryDate, referenceDate)
        const tabMatches =
          tab === "history" ||
          (tab === "active" ? active : !active)
        const queryMatches =
          normalizedQuery.length === 0 ||
          member.name.toLowerCase().includes(normalizedQuery) ||
          member.id.toLowerCase().includes(normalizedQuery)
        const planMatches = planFilter === "all" || member.plan === planFilter
        const days = getMembershipDaysRemaining(member.expiryDate, referenceDate)
        const expiringMatches =
          !expiringSoonOnly ||
          (days !== null && days >= 0 && days <= 30)
        return tabMatches && queryMatches && planMatches && expiringMatches
      })
      .sort((a, b) => {
        if (tab === "active") return a.expiryDate.localeCompare(b.expiryDate)
        return b.expiryDate.localeCompare(a.expiryDate)
      })
  }, [expiringSoonOnly, members, normalizedQuery, planFilter, referenceDate, tab])

  const assignedRenewals = renewalHistory.filter(
    (renewal) => renewal.branchId === assignedBranchId
  )

  if (!employee || !assignedBranch || !assignedBranchId || identityError) {
    return (
      <IdentityFallback
        message={identityError ?? "The current employee or assigned branch could not be resolved."}
      />
    )
  }

  const clearFilters = () => {
    setQuery("")
    setPlanFilter("all")
    setExpiringSoonOnly(false)
  }

  const openRenewal = (member: Member) => {
    const active = isMembershipActive(member.expiryDate, referenceDate)
    const effectiveDate = active ? member.expiryDate : referenceDate
    setSelectedMember(member)
    setNewExpiryDate(addPlanDuration(effectiveDate, member.plan))
    setRenewalAmount(String(member.planFee))
    setPaymentMethod(member.paymentMethod)
    setValidationError("")
    setSuccessMessage("")
  }

  const closeRenewal = () => {
    if (submitting) return
    setSelectedMember(null)
    setValidationError("")
  }

  const confirmRenewal = () => {
    if (!selectedMember) return
    const amount = Number(renewalAmount)
    const effectiveDate = isMembershipActive(
      selectedMember.expiryDate,
      referenceDate
    )
      ? selectedMember.expiryDate
      : referenceDate

    if (!newExpiryDate) {
      setValidationError("Choose a new expiry date.")
      return
    }
    if (newExpiryDate <= effectiveDate) {
      setValidationError(
        `New expiry date must be after ${formatDate(effectiveDate)}.`
      )
      return
    }
    if (!Number.isFinite(amount) || amount < 0) {
      setValidationError("Renewal amount must be a valid non-negative amount.")
      return
    }

    setSubmitting(true)
    const renewal: RenewalRecord = {
      memberId: selectedMember.id,
      memberName: selectedMember.name,
      branchId: assignedBranchId,
      previousExpiryDate: selectedMember.expiryDate,
      newExpiryDate,
      renewalDate: referenceDate,
      renewalAmount: amount,
      paymentMethod,
    }
    renewMember(renewal)
    setSuccessMessage(
      `Local renewal recorded for ${selectedMember.name}. No real payment was processed.`
    )
    setSelectedMember(null)
    setValidationError("")
    setSubmitting(false)
  }

  const hasFilters =
    normalizedQuery.length > 0 ||
    planFilter !== "all" ||
    expiringSoonOnly

  const stats = [
    { label: "Total Memberships", value: members.length, helper: assignedBranch.location, icon: Users },
    { label: "Active Memberships", value: activeCount, helper: "Expiry today or later", icon: CheckCircle2 },
    { label: "Expired Memberships", value: expiredCount, helper: "Expiry before today", icon: Clock3 },
    { label: "Expiring Soon", value: expiringSoonCount, helper: "Within the next 30 days", icon: CalendarClock },
  ]

  return (
    <div className="flex min-w-0 flex-col gap-5 md:gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Memberships</h1>
          <p className="text-sm text-muted-foreground">
            Track membership status, expiry dates, and renewals.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="px-3 py-1.5">{assignedBranch.location}</Badge>
          <Badge variant="secondary" className="px-3 py-1.5 tabular-nums">
            {members.length} memberships
          </Badge>
        </div>
      </div>

      {successMessage ? (
        <div className="flex items-start gap-2 rounded-lg border border-brand/20 bg-brand-muted px-3 py-2.5 text-sm text-brand">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span className="flex-1">{successMessage}</span>
          <button type="button" onClick={() => setSuccessMessage("")} aria-label="Dismiss notification">
            <X className="size-4" />
          </button>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, helper, icon: Icon }) => (
          <Card key={label} size="sm" className="gap-0 py-0">
            <CardContent className="flex flex-col gap-4 p-4">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">{label}</CardTitle>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-muted text-brand">
                  <Icon className="size-3.5" />
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-2xl font-semibold tracking-tight tabular-nums">{value}</span>
                <CardDescription className="text-xs">{helper}</CardDescription>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(value as MembershipTab)} className="min-w-0">
        <TabsList className="grid w-full grid-cols-3 sm:w-fit sm:grid-cols-3">
          <TabsTrigger value="active">Active ({activeCount})</TabsTrigger>
          <TabsTrigger value="expired">Expired ({expiredCount})</TabsTrigger>
          <TabsTrigger value="history">Renewal History</TabsTrigger>
        </TabsList>

        {(["active", "expired"] as const).map((tabValue) => (
          <TabsContent key={tabValue} value={tabValue} className="min-w-0">
            <Card size="sm" className="min-w-0 gap-0 overflow-hidden py-0">
              <CardHeader className="border-b px-4 py-4">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-0.5">
                    <CardTitle className="text-sm font-semibold">
                      {tabValue === "active" ? "Active Memberships" : "Expired Memberships"}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {visibleMembers.length} of {members.length} memberships
                    </CardDescription>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                    <div className="relative sm:w-64">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search name or member ID..."
                        aria-label="Search memberships"
                        className="h-8 w-full pl-8"
                      />
                    </div>
                    <Select value={planFilter} onValueChange={setPlanFilter}>
                      <SelectTrigger size="sm" aria-label="Filter by membership plan" className="h-8 w-full bg-background sm:w-44">
                        <SelectValue placeholder="All plans" />
                      </SelectTrigger>
                      <SelectContent align="start">
                        <SelectItem value="all">All Plans</SelectItem>
                        {plans.map((plan) => (
                          <SelectItem key={plan} value={plan}>{plan}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {tabValue === "active" ? (
                      <Button
                        type="button"
                        variant={expiringSoonOnly ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => setExpiringSoonOnly((current) => !current)}
                        className="h-8 justify-start"
                      >
                        <Clock3 className="size-3.5" />
                        Expiring Soon
                      </Button>
                    ) : null}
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

              {visibleMembers.length > 0 ? (
                <Table className="min-w-[900px]">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="px-4 text-xs text-muted-foreground">Member</TableHead>
                      <TableHead className="px-4 text-xs text-muted-foreground">Plan</TableHead>
                      <TableHead className="px-4 text-xs text-muted-foreground">Start Date</TableHead>
                      <TableHead className="px-4 text-xs text-muted-foreground">Expiry Date</TableHead>
                      <TableHead className="px-4 text-xs text-muted-foreground">Time Status</TableHead>
                      <TableHead className="px-4 text-xs text-muted-foreground">Status</TableHead>
                      <TableHead className="px-4 text-right text-xs text-muted-foreground">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleMembers.map((member) => {
                      const active = isMembershipActive(member.expiryDate, referenceDate)
                      const days = getMembershipDaysRemaining(member.expiryDate, referenceDate)
                      return (
                        <TableRow key={member.id}>
                          <TableCell className="px-4 py-3">
                            <div className="flex flex-col">
                              <span className="font-medium">{member.name}</span>
                              <span className="text-xs text-muted-foreground tabular-nums">{member.id}</span>
                            </div>
                          </TableCell>
                          <TableCell className="px-4 py-3">{member.plan}</TableCell>
                          <TableCell className="px-4 py-3 text-muted-foreground tabular-nums">{formatDate(member.startDate)}</TableCell>
                          <TableCell className="px-4 py-3 text-muted-foreground tabular-nums">{formatDate(member.expiryDate)}</TableCell>
                          <TableCell className="px-4 py-3 text-muted-foreground">
                            {days === null
                              ? "Unavailable"
                              : days >= 0
                                ? days === 0
                                  ? "Expires today"
                                  : `${days} days remaining`
                                : `${Math.abs(days)} days expired`}
                          </TableCell>
                          <TableCell className="px-4 py-3">
                            <StatusBadge tone={active ? "success" : "danger"}>
                              {active ? "Active" : "Expired"}
                            </StatusBadge>
                          </TableCell>
                          <TableCell className="px-4 py-3 text-right">
                            <Button type="button" variant="outline" size="sm" onClick={() => openRenewal(member)} className="h-7 gap-1.5 px-2 text-xs">
                              <RefreshCw className="size-3.5" />
                              Renew
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              ) : (
                <CardContent className="flex min-h-48 flex-col items-center justify-center gap-1 text-center">
                  <CardTitle>No memberships match</CardTitle>
                  <CardDescription>Try a different search, plan, or filter.</CardDescription>
                  {hasFilters ? (
                    <Button type="button" variant="outline" size="sm" onClick={clearFilters} className="mt-3">
                      Clear filters
                    </Button>
                  ) : null}
                </CardContent>
              )}
            </Card>
          </TabsContent>
        ))}

        <TabsContent value="history" className="min-w-0">
          <Card size="sm" className="min-w-0 gap-0 overflow-hidden py-0">
            <CardHeader className="border-b px-4 py-4">
              <CardTitle className="text-sm font-semibold">Renewal History</CardTitle>
              <CardDescription className="text-xs">
                Local demo renewals for {assignedBranch.location}
              </CardDescription>
            </CardHeader>
            {assignedRenewals.length > 0 ? (
              <Table className="min-w-[760px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="px-4">Member</TableHead>
                    <TableHead className="px-4">Previous Expiry</TableHead>
                    <TableHead className="px-4">New Expiry</TableHead>
                    <TableHead className="px-4">Renewal Date</TableHead>
                    <TableHead className="px-4 text-right">Amount</TableHead>
                    <TableHead className="px-4 text-right">Method</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignedRenewals.map((renewal) => (
                    <TableRow key={`${renewal.memberId}-${renewal.renewalDate}-${renewal.newExpiryDate}`}>
                      <TableCell className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-medium">{renewal.memberName}</span>
                          <span className="text-xs text-muted-foreground tabular-nums">{renewal.memberId}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-muted-foreground">{formatDate(renewal.previousExpiryDate)}</TableCell>
                      <TableCell className="px-4 py-3">{formatDate(renewal.newExpiryDate)}</TableCell>
                      <TableCell className="px-4 py-3 text-muted-foreground">{formatDate(renewal.renewalDate)}</TableCell>
                      <TableCell className="px-4 py-3 text-right tabular-nums">{formatINR(renewal.renewalAmount)}</TableCell>
                      <TableCell className="px-4 py-3 text-right">{paymentMethodLabels[renewal.paymentMethod]}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <CardContent className="flex min-h-48 items-center justify-center text-sm text-muted-foreground">
                No renewals have been recorded for this branch
              </CardContent>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={selectedMember !== null} onOpenChange={(open) => { if (!open) closeRenewal() }}>
        <DialogContent className="max-h-[calc(100vh-2rem)] max-w-[calc(100%-2rem)] overflow-y-auto sm:max-w-lg">
          {selectedMember ? (
            <>
              <DialogHeader>
                <DialogTitle>Renew Membership</DialogTitle>
                <DialogDescription>
                  Local demo renewal for {selectedMember.name} ({selectedMember.id})
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 text-sm">
                <div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/30 p-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Current plan</p>
                    <p className="mt-1 font-medium">{selectedMember.plan}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Current expiry</p>
                    <p className="mt-1 font-medium">{formatDate(selectedMember.expiryDate)}</p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-xs font-medium">
                    New expiry date
                    <Input
                      type="date"
                      value={newExpiryDate}
                      min={
                        isMembershipActive(selectedMember.expiryDate, referenceDate)
                          ? selectedMember.expiryDate
                          : referenceDate
                      }
                      onChange={(event) => setNewExpiryDate(event.target.value)}
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-medium">
                    Renewal amount
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={renewalAmount}
                      onChange={(event) => setRenewalAmount(event.target.value)}
                      placeholder="0"
                    />
                  </label>
                </div>

                <label className="grid gap-1.5 text-xs font-medium">
                  Payment method
                  <Select value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="online">Online</SelectItem>
                      <SelectItem value="offline">Offline</SelectItem>
                    </SelectContent>
                  </Select>
                </label>

                {validationError ? (
                  <p className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                    {validationError}
                  </p>
                ) : null}
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={closeRenewal} disabled={submitting}>
                  Cancel
                </Button>
                <Button type="button" onClick={confirmRenewal} disabled={submitting}>
                  {submitting ? "Recording..." : "Confirm Renewal"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
