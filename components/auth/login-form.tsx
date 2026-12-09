"use client"

import * as React from "react"
import { useState } from "react"
import { EyeIcon, EyeOffIcon, Loader2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

import { cn } from "@/lib/utils"

type UserRole = "owner" | "employee"

interface LoginFormProps {
  onSubmit?: (data: { email: string; password: string; role: UserRole; remember: boolean }) => void
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const [role, setRole] = useState<UserRole>("owner")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<"email" | "password", string>>>({})

  const validateEmail = (value: string): string | undefined => {
    if (!value) return "Email is required"
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Invalid email format"
    return undefined
  }

  const validatePassword = (value: string): string | undefined => {
    if (!value) return "Password is required"
    return undefined
  }

  const handleEmailChange = (value: string) => {
    setEmail(value)
    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
  }

  const handlePasswordChange = (value: string) => {
    setPassword(value)
    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const emailError = validateEmail(email)
    const passwordError = validatePassword(password)

    if (emailError || passwordError) {
      setErrors({ email: emailError, password: passwordError })
      return
    }

    setIsLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 1500))

    if (onSubmit) {
      onSubmit({ email, password, role, remember })
    }

    setIsLoading(false)
  }

  return (
    <Card className="w-full max-w-md bg-neutral-950 border-neutral-800">
      <CardHeader className="text-center pb-2">
        <div className="mb-4">
          <span className="text-xl font-bold tracking-tight text-white">GYMFLOW</span>
          <p className="mt-1 text-xs text-neutral-500 uppercase tracking-wider">Gym Management System</p>
        </div>
        <CardTitle className="text-2xl font-semibold text-white">Welcome Back</CardTitle>
        <CardDescription className="text-neutral-400">Sign in to manage your gym.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2 bg-neutral-900 rounded-lg p-1" role="radiogroup" aria-label="Select login role">
          <button
            type="button"
            role="radio"
            aria-checked={role === "owner"}
            onClick={() => setRole("owner")}
            className={cn(
              "rounded-md py-2 text-sm font-medium transition-colors",
              role === "owner"
                ? "bg-neutral-800 text-white"
                : "text-neutral-400 hover:text-white"
            )}
          >
            Owner / Admin
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={role === "employee"}
            onClick={() => setRole("employee")}
            className={cn(
              "rounded-md py-2 text-sm font-medium transition-colors",
              role === "employee"
                ? "bg-neutral-800 text-white"
                : "text-neutral-400 hover:text-white"
            )}
          >
            Employee
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-medium text-neutral-300">
              Email Address
            </Label>
            <div className="relative">
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                onBlur={() => {
                  const error = validateEmail(email)
                  if (error) setErrors((prev) => ({ ...prev, email: error }))
                }}
                placeholder="Enter your email address"
                className={cn(
                  "bg-neutral-900 border-neutral-700 placeholder-neutral-500",
                  errors.email && "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                )}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                disabled={isLoading}
              />
              {errors.email && (
                <p id="email-error" className="mt-1 text-xs text-red-400" role="alert">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm font-medium text-neutral-300">
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                onBlur={() => {
                  const error = validatePassword(password)
                  if (error) setErrors((prev) => ({ ...prev, password: error }))
                }}
                placeholder="Enter your password"
                className={cn(
                  "bg-neutral-900 border-neutral-700 placeholder-neutral-500 pr-10",
                  errors.password && "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                )}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? "password-error" : undefined}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                disabled={isLoading}
              >
                {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
              </button>
              {errors.password && (
                <p id="password-error" className="mt-1 text-xs text-red-400" role="alert">
                  {errors.password}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2 cursor-pointer text-sm text-neutral-300">
              <Checkbox
                checked={remember}
                onCheckedChange={(checked) => setRemember(checked as boolean)}
                className="data-[state=checked]:bg-neutral-700 data-[state=checked]:border-neutral-600 focus-visible:ring-neutral-500"
                disabled={isLoading}
              />
              Remember me
            </Label>
            <a
              href="#"
              className={cn(
                "text-sm text-neutral-400 hover:text-white transition-colors",
                isLoading && "pointer-events-none opacity-50"
              )}
              aria-disabled={isLoading}
            >
              Forgot password?
            </a>
          </div>

          <Button
            type="submit"
            className="w-full h-10 bg-neutral-800 hover:bg-neutral-700 text-white font-medium transition-colors"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2Icon className="size-4 animate-spin" />
                Signing in...
              </span>
            ) : (
              `Sign In as ${role === "owner" ? "Owner / Admin" : "Employee"}`
            )}
          </Button>
        </form>

        <p className="text-center text-xs text-neutral-500">
          &copy; 2026 GymFlow. All rights reserved.
        </p>
      </CardContent>
    </Card>
  )
}