export function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value)
}

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

export function formatDate(value: string) {
  return dateFormatter.format(new Date(value))
}

export function isMembershipActive(
  expiryDate: string,
  referenceDate: string
) {
  const expiry = new Date(`${expiryDate.slice(0, 10)}T00:00:00.000Z`)
  if (Number.isNaN(expiry.getTime())) {
    return false
  }

  const today = new Date(`${referenceDate.slice(0, 10)}T00:00:00.000Z`)
  if (Number.isNaN(today.getTime())) {
    return false
  }

  return expiry >= today
}

export function isMembershipExpired(expiryDate: string, referenceDate: string) {
  return !isMembershipActive(expiryDate, referenceDate)
}

export function getMembershipDaysRemaining(
  expiryDate: string,
  referenceDate: string
) {
  const expiry = new Date(`${expiryDate.slice(0, 10)}T00:00:00.000Z`)
  const today = new Date(`${referenceDate.slice(0, 10)}T00:00:00.000Z`)
  if (Number.isNaN(expiry.getTime()) || Number.isNaN(today.getTime())) {
    return null
  }

  return Math.round((expiry.getTime() - today.getTime()) / 86_400_000)
}
