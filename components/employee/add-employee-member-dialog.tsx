"use client"

import { useMemo, useState } from "react"
import { Plus, UserRound } from "lucide-react"

import { useEmployeeData } from "@/components/employee/employee-data-provider"
import { Badge } from "@/components/ui/badge"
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
import { formatINR, type Member, type PaymentMethod } from "@/lib/mock-data"

interface AddEmployeeMemberDialogProps {
  onAdded: (member: Member) => void
}

interface FormErrors {
  name?: string
  phone?: string
  email?: string
  plan?: string
  startDate?: string
  expiryDate?: string
  planFee?: string
}

export function AddEmployeeMemberDialog({
  onAdded,
}: AddEmployeeMemberDialogProps) {
  const { assignedBranch, assignedBranchId, members, referenceDate, addMember } =
    useEmployeeData()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [plan, setPlan] = useState("")
  const [startDate, setStartDate] = useState(referenceDate)
  const [expiryDate, setExpiryDate] = useState("")
  const [planFee, setPlanFee] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("online")
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const plans = useMemo(() => {
    const planFees = new Map<string, number>()
    for (const member of members) {
      if (member.branchId === assignedBranchId && !planFees.has(member.plan)) {
        planFees.set(member.plan, member.planFee)
      }
    }
    return [...planFees].map(([label, fee]) => ({ label, fee }))
  }, [assignedBranchId, members])

  const resetForm = () => {
    setName("")
    setPhone("")
    setEmail("")
    setPlan("")
    setStartDate(referenceDate)
    setExpiryDate("")
    setPlanFee("")
    setPaymentMethod("online")
    setErrors({})
    setSubmitting(false)
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (submitting) return
    setOpen(nextOpen)
    if (!nextOpen) resetForm()
  }

  const handlePlanChange = (value: string) => {
    setPlan(value)
    const selectedPlan = plans.find((option) => option.label === value)
    setPlanFee(selectedPlan ? String(selectedPlan.fee) : "")
  }

  const submit = () => {
    const nextErrors: FormErrors = {}
    const trimmedName = name.trim()
    const normalizedPhone = phone.trim()
    const normalizedEmail = email.trim()
    const phoneDigits = normalizedPhone.replace(/\D/g, "")

    if (!trimmedName) nextErrors.name = "Full name is required."
    if (!normalizedPhone) {
      nextErrors.phone = "Phone number is required."
    } else if (
      !/^[+\d\s().-]+$/.test(normalizedPhone) ||
      phoneDigits.length < 10 ||
      phoneDigits.length > 15
    ) {
      nextErrors.phone = "Enter a valid phone number with 10 to 15 digits."
    }
    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      nextErrors.email = "Enter a valid email address."
    }
    if (!plans.some((option) => option.label === plan)) {
      nextErrors.plan = "Choose an available membership plan."
    }
    if (!startDate || Number.isNaN(Date.parse(`${startDate}T00:00:00Z`))) {
      nextErrors.startDate = "Enter a valid membership start date."
    }
    if (!expiryDate || Number.isNaN(Date.parse(`${expiryDate}T00:00:00Z`))) {
      nextErrors.expiryDate = "Enter a valid membership expiry date."
    } else if (startDate && expiryDate <= startDate) {
      nextErrors.expiryDate = "Expiry date must be after the start date."
    }
    const fee = Number(planFee)
    if (planFee.trim() === "" || !Number.isFinite(fee) || fee < 0) {
      nextErrors.planFee = "Enter a valid non-negative membership fee."
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    if (!assignedBranch || !assignedBranchId) return

    setSubmitting(true)
    try {
      const createdMember = addMember({
        name: trimmedName,
        contact: normalizedPhone,
        ...(normalizedEmail ? { email: normalizedEmail } : {}),
        plan,
        startDate,
        expiryDate,
        planFee: fee,
        paymentMethod,
      })
      onAdded(createdMember)
      setOpen(false)
      resetForm()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button type="button" className="w-full gap-2 sm:w-auto">
          <Plus className="size-4" />
          Add Member
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100vh-2rem)] max-w-[calc(100%-2rem)] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Member</DialogTitle>
          <DialogDescription>
            Add a member to your assigned branch. This is local demo data; no
            payment will be collected.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5">
          <section className="grid gap-3">
            <h2 className="text-sm font-semibold">Personal Information</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5 sm:col-span-2">
                <Label htmlFor="member-name">Full Name *</Label>
                <Input
                  id="member-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  placeholder="Member full name"
                  autoComplete="name"
                />
                {errors.name ? <p className="text-xs text-destructive">{errors.name}</p> : null}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="member-phone">Phone Number *</Label>
                <Input
                  id="member-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                />
                {errors.phone ? <p className="text-xs text-destructive">{errors.phone}</p> : null}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="member-email">Email (optional)</Label>
                <Input
                  id="member-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  placeholder="name@example.com"
                  autoComplete="email"
                />
                {errors.email ? <p className="text-xs text-destructive">{errors.email}</p> : null}
              </div>
            </div>
          </section>

          <section className="grid gap-3">
            <h2 className="text-sm font-semibold">Membership Information</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5 sm:col-span-2">
                <Label htmlFor="member-plan">Membership Plan *</Label>
                <Select value={plan} onValueChange={handlePlanChange}>
                  <SelectTrigger id="member-plan" aria-invalid={Boolean(errors.plan)} className="w-full">
                    <SelectValue placeholder="Select an existing branch plan" />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map((option) => (
                      <SelectItem key={option.label} value={option.label}>
                        {option.label} · {formatINR(option.fee)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.plan ? <p className="text-xs text-destructive">{errors.plan}</p> : null}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="member-start-date">Membership Start Date *</Label>
                <Input
                  id="member-start-date"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  aria-invalid={Boolean(errors.startDate)}
                />
                {errors.startDate ? <p className="text-xs text-destructive">{errors.startDate}</p> : null}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="member-expiry-date">Membership Expiry Date *</Label>
                <Input
                  id="member-expiry-date"
                  type="date"
                  value={expiryDate}
                  min={startDate}
                  onChange={(event) => setExpiryDate(event.target.value)}
                  aria-invalid={Boolean(errors.expiryDate)}
                />
                {errors.expiryDate ? <p className="text-xs text-destructive">{errors.expiryDate}</p> : null}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="member-fee">Membership Fee *</Label>
                <Input
                  id="member-fee"
                  type="number"
                  min="0"
                  step="1"
                  value={planFee}
                  readOnly
                  aria-invalid={Boolean(errors.planFee)}
                  placeholder="0"
                />
                {errors.planFee ? <p className="text-xs text-destructive">{errors.planFee}</p> : null}
                <p className="text-xs text-muted-foreground">
                  Fee is billed only; no payment is recorded.
                </p>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="member-payment-method">Payment Method</Label>
                <Select
                  value={paymentMethod}
                  onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
                >
                  <SelectTrigger id="member-payment-method" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="offline">Offline</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>

          <section className="grid gap-2">
            <h2 className="text-sm font-semibold">Branch Assignment</h2>
            <div className="flex items-center gap-2 rounded-lg border bg-muted/30 px-3 py-2.5">
              <UserRound className="size-4 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">Assigned branch</p>
                <p className="truncate text-sm font-medium">{assignedBranch?.location}</p>
              </div>
              <Badge variant="outline">Read only</Badge>
            </div>
          </section>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="button" onClick={submit} disabled={submitting}>
            {submitting ? "Adding..." : "Add Member"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
