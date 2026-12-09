"use client"

import Link from "next/link"
import {
  BadgeCheck,
  Building2,
  CircleDollarSign,
  Clock3,
  Mail,
  MapPin,
  Phone,
  UserCheck,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react"

import { useEmployeeData } from "@/components/employee/employee-data-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  formatINR,
  formatDate,
  getBranchManagerName,
  getMembershipDaysRemaining,
  isMembershipActive,
  isMembershipExpired,
  type Payment,
} from "@/lib/mock-data"

const numberFormatter = new Intl.NumberFormat("en-IN")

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

export function EmployeeOverview() {
  const {
    employee,
    assignedBranch,
    identityError,
    members,
    payments,
    financialSummary,
    referenceDate,
  } = useEmployeeData()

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

  const activeMemberships = members.filter((member) =>
    isMembershipActive(member.expiryDate, referenceDate)
  ).length
  const expiredMemberships = members.filter((member) =>
    isMembershipExpired(member.expiryDate, referenceDate)
  ).length
  const todaysCollections = payments
    .filter(
      (payment) =>
        payment.status === "succeeded" && payment.paidAt.slice(0, 10) === referenceDate
    )
    .reduce((total, payment) => total + payment.amount, 0)

  const expiringSoon = members
    .map((member) => ({
      member,
      daysRemaining: getMembershipDaysRemaining(
        member.expiryDate,
        referenceDate
      ),
    }))
    .filter(
      ({ daysRemaining }) =>
        daysRemaining !== null && daysRemaining >= 0 && daysRemaining <= 30
    )
    .sort((a, b) => (a.daysRemaining ?? 0) - (b.daysRemaining ?? 0))

  const recentPayments = [...payments].sort(
    (a, b) =>
      b.paidAt.localeCompare(a.paidAt) || b.id.localeCompare(a.id)
  )

  const getMemberName = (payment: Payment) =>
    members.find((member) => member.id === payment.memberId)?.name ??
    "Unknown member"

  const kpis = [
    {
      label: "Total Members",
      value: numberFormatter.format(members.length),
      helper: assignedBranch.location,
      icon: Users,
    },
    {
      label: "Active Memberships",
      value: numberFormatter.format(activeMemberships),
      helper: "Based on expiry date",
      icon: UserCheck,
    },
    {
      label: "Expired Memberships",
      value: numberFormatter.format(expiredMemberships),
      helper: "Expiry date passed",
      icon: Clock3,
    },
    {
      label: "Outstanding Dues",
      value: formatINR(financialSummary?.outstandingDues ?? 0),
      helper: "Branch outstanding balance",
      icon: WalletCards,
    },
    {
      label: "Today's Collections",
      value: formatINR(todaysCollections),
      helper: "Successful payments today",
      icon: CircleDollarSign,
    },
  ]

  return (
    <div className="flex min-w-0 flex-col gap-5 md:gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Good morning, {employee.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            {formatDate(referenceDate)}
          </p>
        </div>
        <Badge variant="outline" className="w-fit bg-background px-3 py-1.5">
          <Building2 className="size-3.5" />
          {assignedBranch.location}
        </Badge>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Card size="sm" className="gap-0 py-0">
          <CardHeader className="border-b px-4 py-4">
            <CardTitle className="text-sm font-semibold">Employee Profile</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 sm:col-span-2">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-muted text-brand">
                <UserRound className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-foreground">{employee.name}</p>
                <p className="text-xs text-muted-foreground">{employee.designation}</p>
                <p className="mt-1 text-xs tabular-nums text-muted-foreground">{employee.id}</p>
              </div>
            </div>
            <div className="text-xs">
              <p className="text-muted-foreground">Joining date</p>
              <p className="mt-1 font-medium">{formatDate(employee.joiningDate)}</p>
            </div>
            <div className="text-xs">
              <p className="text-muted-foreground">Employment status</p>
              <div className="mt-1">
                <StatusBadge tone={employee.status === "active" ? "success" : "neutral"}>
                  {employee.status === "active" ? "Active" : "Inactive"}
                </StatusBadge>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs sm:col-span-2">
              <Phone className="size-3.5 text-muted-foreground" />
              <span>{employee.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-xs sm:col-span-2">
              <Mail className="size-3.5 text-muted-foreground" />
              <span className="break-all">{employee.email}</span>
            </div>
          </CardContent>
        </Card>

        <Card size="sm" className="gap-0 py-0">
          <CardHeader className="border-b px-4 py-4">
            <CardTitle className="text-sm font-semibold">Assigned Branch</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-foreground">{assignedBranch.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{assignedBranch.location}</p>
              </div>
              <StatusBadge
                tone={
                  assignedBranch.status === "active"
                    ? "success"
                    : assignedBranch.status === "maintenance"
                      ? "warning"
                      : "neutral"
                }
              >
                {assignedBranch.status === "active"
                  ? "Active"
                  : assignedBranch.status === "maintenance"
                    ? "Maintenance"
                    : "Inactive"}
              </StatusBadge>
            </div>
            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <div className="flex items-start gap-2 sm:col-span-2">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                <span>{assignedBranch.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="size-3.5 shrink-0 text-muted-foreground" />
                <span>{assignedBranch.contact}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="break-all">{assignedBranch.email}</span>
              </div>
              <p className="sm:col-span-2">
                <span className="text-muted-foreground">Manager: </span>
                <span className="font-medium">
                  {getBranchManagerName(assignedBranch.id)}
                </span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpis.map(({ label, value, helper, icon: Icon }) => (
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
                <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                  {value}
                </span>
                <CardDescription className="text-xs">{helper}</CardDescription>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid min-w-0 gap-3 lg:grid-cols-2">
        <Card size="sm" className="min-w-0 gap-0 overflow-hidden py-0">
          <CardHeader className="border-b px-4 py-4">
            <CardTitle className="text-sm font-semibold">Expiring Soon</CardTitle>
            <CardDescription className="text-xs">
              Memberships expiring within 30 days
            </CardDescription>
          </CardHeader>
          {expiringSoon.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-4">Member</TableHead>
                  <TableHead className="px-4">Plan</TableHead>
                  <TableHead className="px-4">Expiry</TableHead>
                  <TableHead className="px-4 text-right">Remaining</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expiringSoon.map(({ member, daysRemaining }) => (
                  <TableRow key={member.id}>
                    <TableCell className="px-4 py-3 font-medium">{member.name}</TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground">{member.plan}</TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground">
                      {formatDate(member.expiryDate)}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      <Badge variant="secondary" className="tabular-nums">
                        {daysRemaining === 0
                          ? "Today"
                          : `${daysRemaining} ${daysRemaining === 1 ? "day" : "days"}`}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <CardContent className="flex min-h-32 items-center justify-center text-sm text-muted-foreground">
              No memberships expire within the next 30 days
            </CardContent>
          )}
        </Card>

        <Card size="sm" className="min-w-0 gap-0 overflow-hidden py-0">
          <CardHeader className="border-b px-4 py-4">
            <CardTitle className="text-sm font-semibold">Recent Payments</CardTitle>
            <CardDescription className="text-xs">
              Latest assigned-branch transactions
            </CardDescription>
          </CardHeader>
          {recentPayments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-4">Member</TableHead>
                  <TableHead className="px-4">Amount</TableHead>
                  <TableHead className="px-4">Date</TableHead>
                  <TableHead className="px-4 text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentPayments.slice(0, 6).map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="px-4 py-3 font-medium">
                      {getMemberName(payment)}
                    </TableCell>
                    <TableCell className="px-4 py-3 tabular-nums">
                      {formatINR(payment.amount)}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground">
                      {formatDate(payment.paidAt)}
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
            <CardContent className="flex min-h-32 items-center justify-center text-sm text-muted-foreground">
              No payments recorded for this branch
            </CardContent>
          )}
        </Card>
      </div>

      <Card size="sm" className="gap-0 py-0">
        <CardHeader className="border-b px-4 py-4">
          <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 p-4 sm:grid-cols-3">
          <Button asChild variant="outline" className="justify-start">
            <Link href="/employee/members">
              <Users className="size-4" />
              Members
            </Link>
          </Button>
          <Button asChild variant="outline" className="justify-start">
            <Link href="/employee/memberships">
              <BadgeCheck className="size-4" />
              Memberships
            </Link>
          </Button>
          <Button asChild variant="outline" className="justify-start">
            <Link href="/employee/account">
              <UserRound className="size-4" />
              My Account
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
