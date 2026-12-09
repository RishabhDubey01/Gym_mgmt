"use client"

import { useState } from "react"
import type { FormEvent, ReactNode } from "react"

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
import type { Branch } from "@/lib/mock-data"

interface AddGymDialogProps {
  onAdd: (
    branch: Pick<
      Branch,
      "name" | "location" | "address" | "contact" | "email"
    >
  ) => void
  children: ReactNode
  triggerClassName?: string
}

export function AddGymDialog({
  onAdd,
  children,
  triggerClassName,
}: AddGymDialogProps) {
  const [open, setOpen] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const value = (name: string) => String(formData.get(name) ?? "").trim()

    onAdd({
      name: value("name"),
      location: value("location"),
      address: value("address"),
      contact: value("contact"),
      email: value("email"),
    })
    event.currentTarget.reset()
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="brand"
          className={triggerClassName}
        >
          {children}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add gym branch</DialogTitle>
          <DialogDescription>
            Add the branch details. You can assign employees after it is created.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="branch-name">Gym name</Label>
              <Input
                id="branch-name"
                name="name"
                placeholder="Ironclad Fitness"
                autoComplete="organization"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="branch-location">Branch location</Label>
              <Input
                id="branch-location"
                name="location"
                placeholder="Andheri West, Mumbai"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="branch-address">Street address</Label>
              <Input
                id="branch-address"
                name="address"
                placeholder="Street, area, city, postal code"
                autoComplete="street-address"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="branch-phone">Contact phone</Label>
              <Input
                id="branch-phone"
                name="contact"
                type="tel"
                placeholder="+91 98765 43210"
                autoComplete="tel"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="branch-email">Contact email</Label>
              <Input
                id="branch-email"
                name="email"
                type="email"
                placeholder="branch@example.com"
                autoComplete="email"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="brand">
              Add branch
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
