import type { ReactNode } from "react"

import { AppShell } from "@/components/shared/app-shell"
import { EmployeeDataProvider } from "@/components/employee/employee-data-provider"

export default function EmployeeLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <EmployeeDataProvider>
      <AppShell role="employee">{children}</AppShell>
    </EmployeeDataProvider>
  )
}
