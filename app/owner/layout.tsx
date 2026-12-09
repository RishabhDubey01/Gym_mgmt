import type { ReactNode } from "react"

import { AppShell } from "@/components/shared/app-shell"
import { OwnerDataProvider } from "@/components/owner/owner-data-provider"

export default function OwnerLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <OwnerDataProvider>
      <AppShell role="owner">{children}</AppShell>
    </OwnerDataProvider>
  )
}
