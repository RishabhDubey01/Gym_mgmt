import type { Branch, BranchDataset, Employee, Member } from "../types"
import { andheriDataset } from "./andheri"
import { banjaraDataset } from "./banjara"
import { bhopalAreraDataset } from "./bhopal-arera"
import { bhopalMpNagarDataset } from "./bhopal-mp-nagar"
import { gurugramDataset } from "./gurugram"
import { koramangalaDataset } from "./koramangala"

export const branchDatasets: BranchDataset[] = [
  andheriDataset,
  koramangalaDataset,
  banjaraDataset,
  gurugramDataset,
  bhopalMpNagarDataset,
  bhopalAreraDataset,
]

export const branches: Branch[] = branchDatasets.map((dataset) => dataset.branch)

export const employees: Employee[] = branchDatasets
  .flatMap((dataset) => dataset.employees)
  .sort((a, b) => a.id.localeCompare(b.id))

export const members: Member[] = branchDatasets
  .flatMap((dataset) => dataset.members)
  .sort((a, b) => a.id.localeCompare(b.id))

export const payments = branchDatasets
  .flatMap((dataset) => dataset.payments)
  .sort((a, b) => a.id.localeCompare(b.id))

function assertUniqueIds(ids: string[], entity: string) {
  const seen = new Set<string>()

  for (const id of ids) {
    if (seen.has(id)) {
      throw new Error(`Duplicate ${entity} id in mock data: ${id}`)
    }
    seen.add(id)
  }
}

function validateBranchDatasets(datasets: BranchDataset[]) {
  assertUniqueIds(
    datasets.map((dataset) => dataset.branch.id),
    "branch"
  )
  assertUniqueIds(
    datasets.flatMap((dataset) =>
      dataset.employees.map((employee) => employee.id)
    ),
    "employee"
  )
  assertUniqueIds(
    datasets.flatMap((dataset) => dataset.members.map((member) => member.id)),
    "member"
  )
  assertUniqueIds(
    datasets.flatMap((dataset) =>
      dataset.payments.map((payment) => payment.id)
    ),
    "payment"
  )

  for (const { branch, employees, members, payments } of datasets) {
    if (!employees.some((employee) => employee.id === branch.managerId)) {
      throw new Error(
        `Branch ${branch.id} references manager ${branch.managerId}, which is not assigned to the branch`
      )
    }

    for (const employee of employees) {
      if (employee.branchId !== branch.id) {
        throw new Error(
          `Employee ${employee.id} is grouped under ${branch.id} but references ${employee.branchId}`
        )
      }
    }

    for (const member of members) {
      if (member.branchId !== branch.id) {
        throw new Error(
          `Member ${member.id} is grouped under ${branch.id} but references ${member.branchId}`
        )
      }
    }

    for (const payment of payments) {
      if (payment.branchId !== branch.id) {
        throw new Error(
          `Payment ${payment.id} is grouped under ${branch.id} but references ${payment.branchId}`
        )
      }

      if (!members.some((member) => member.id === payment.memberId)) {
        throw new Error(
          `Payment ${payment.id} references member ${payment.memberId}, which is not assigned to ${branch.id}`
        )
      }
    }

    for (const member of members) {
      const collected = payments
        .filter(
          (payment) =>
            payment.memberId === member.id && payment.status === "succeeded"
        )
        .reduce((total, payment) => total + payment.amount, 0)

      if (collected !== member.paidAmount) {
        throw new Error(
          `Member ${member.id} records ${member.paidAmount} paid, but ${branch.id} has ${collected} in succeeded payments`
        )
      }
    }
  }
}

validateBranchDatasets(branchDatasets)
