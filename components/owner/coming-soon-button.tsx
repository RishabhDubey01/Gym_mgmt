"use client"

import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type ComingSoonButtonProps = Omit<
  ComponentProps<typeof Button>,
  "asChild" | "disabled"
>

export function ComingSoonButton({
  className,
  variant = "brand",
  children,
  ...props
}: ComingSoonButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className={cn("inline-flex max-w-full", className)}>
          <Button
            type="button"
            variant={variant}
            disabled
            aria-disabled="true"
            className="w-full"
            {...props}
          >
            {children}
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>Coming soon</TooltipContent>
    </Tooltip>
  )
}
