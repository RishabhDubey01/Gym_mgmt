"use client"

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  formatINR,
  getFinancialKPIs,
  getPaymentCollectionTrend,
  type Branch,
} from "@/lib/mock-data"

const branchChartConfig = {
  amountCollected: {
    label: "Amount collected",
    color: "var(--brand)",
  },
  outstandingDues: {
    label: "Outstanding dues",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

const trendChartConfig = {
  amountCollected: {
    label: "Amount collected",
    color: "var(--brand)",
  },
} satisfies ChartConfig

function formatCompactINR(value: number) {
  return `₹${value >= 1000 ? `${value / 1000}k` : value}`
}

interface FinancialChartsProps {
  branches: Branch[]
  selectedBranchId: string
}

export function FinancialCharts({
  branches,
  selectedBranchId,
}: FinancialChartsProps) {
  const scopedBranchId =
    selectedBranchId === "all" ? undefined : selectedBranchId
  const selectedBranch = scopedBranchId
    ? branches.find((branch) => branch.id === scopedBranchId)
    : undefined
  const branchContext = selectedBranch
    ? `At ${selectedBranch.location}`
    : `Across ${branches.length} branches`

  const branchData = branches.map((branch) => {
    const { amountCollected, outstandingDues } = getFinancialKPIs(branch.id)
    return {
      branch: branch.location.split(",")[0].trim(),
      amountCollected,
      outstandingDues,
    }
  })

  const trendData = getPaymentCollectionTrend(scopedBranchId)
  const hasBranchFinancialData =
    branchData.length > 0 &&
    branchData.some(
      ({ amountCollected, outstandingDues }) =>
        amountCollected !== 0 || outstandingDues !== 0
    )

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <Card size="sm" className="gap-0 overflow-hidden py-0">
        <CardHeader className="border-b px-4 py-4">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="text-sm font-semibold text-foreground">
              Branch finances
            </CardTitle>
            <CardDescription className="text-xs">
              Collected vs outstanding · {branchContext}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-4 py-4">
          {hasBranchFinancialData ? (
            <ChartContainer config={branchChartConfig}>
              <BarChart data={branchData} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="branch"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={formatCompactINR}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      formatter={(value) => formatINR(Number(value))}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                  dataKey="amountCollected"
                  fill="var(--color-amountCollected)"
                  radius={4}
                />
                <Bar
                  dataKey="outstandingDues"
                  fill="var(--color-outstandingDues)"
                  radius={4}
                />
              </BarChart>
            </ChartContainer>
          ) : (
            <div className="flex aspect-video items-center justify-center text-sm text-muted-foreground">
              No branch financial records
            </div>
          )}
        </CardContent>
      </Card>

      <Card size="sm" className="gap-0 overflow-hidden py-0">
        <CardHeader className="border-b px-4 py-4">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="text-sm font-semibold text-foreground">
              Payment collection trend
            </CardTitle>
            <CardDescription className="text-xs">
              Successful payments by month · {branchContext}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-4 py-4">
          {trendData.length > 0 ? (
            <ChartContainer config={trendChartConfig}>
              <AreaChart data={trendData} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={24}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={formatCompactINR}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      formatter={(value) => formatINR(Number(value))}
                    />
                  }
                />
                <Area
                  dataKey="amountCollected"
                  type="monotone"
                  stroke="var(--color-amountCollected)"
                  fill="var(--color-amountCollected)"
                  fillOpacity={0.15}
                  strokeWidth={2}
                  dot={trendData.length === 1 ? { r: 4 } : false}
                />
              </AreaChart>
            </ChartContainer>
          ) : (
            <div className="flex aspect-video items-center justify-center text-sm text-muted-foreground">
              No successful payments yet
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
